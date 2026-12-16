import { ensureTables, getSql } from "@/lib/db";

/**
 * POST /(api)/bookings  { ride_id, passenger_name, passenger_email }
 * Reserva UMA vaga. A vaga é ocupada e a reserva criada no mesmo comando SQL: o UPDATE só
 * acontece se ainda houver vaga, então duas pessoas não conseguem pegar a última vaga juntas.
 */
export async function POST(request: Request) {
  try {
    const sql = getSql();
    await ensureTables(sql);

    const body = await request.json();
    const rideId = Number(body.ride_id);
    const name = String(body.passenger_name ?? "").trim();
    const email = String(body.passenger_email ?? "").trim();

    if (!Number.isInteger(rideId) || rideId <= 0 || !name || !email) {
      return Response.json({ error: "Dados da reserva incompletos" }, { status: 400 });
    }

    const booked = await sql`
      WITH updated AS (
        UPDATE rides
        SET booked_seats = booked_seats + 1
        WHERE id = ${rideId}
          AND booked_seats < seats
          AND departure_at > NOW()
          AND driver_email <> ${email}
        RETURNING id
      )
      INSERT INTO bookings (ride_id, passenger_name, passenger_email)
      SELECT id, ${name}, ${email} FROM updated
      RETURNING id, ride_id
    `;

    if (booked.length > 0) {
      return Response.json({ data: booked[0] }, { status: 201 });
    }

    // Nenhuma vaga foi ocupada: descobre o motivo para avisar o usuário.
    const [ride] = await sql`
      SELECT driver_email, seats, booked_seats, departure_at FROM rides WHERE id = ${rideId}
    `;

    if (!ride) {
      return Response.json({ error: "Carona não encontrada" }, { status: 404 });
    }
    if (ride.driver_email === email) {
      return Response.json({ error: "Você não pode reservar a sua própria carona" }, { status: 400 });
    }
    if (new Date(ride.departure_at).getTime() <= Date.now()) {
      return Response.json({ error: "Essa carona já saiu" }, { status: 400 });
    }
    if (ride.booked_seats >= ride.seats) {
      return Response.json({ error: "Todas as vagas dessa carona já foram reservadas" }, { status: 409 });
    }
    return Response.json({ error: "Não foi possível reservar essa vaga" }, { status: 409 });
  } catch (error: any) {
    // 23505 = violação de unicidade: o passageiro já tem reserva nessa carona.
    if (error?.code === "23505") {
      return Response.json({ error: "Você já reservou uma vaga nesta carona" }, { status: 409 });
    }
    console.error(error);
    return Response.json({ error: "Erro ao reservar a carona" }, { status: 500 });
  }
}

/** GET /(api)/bookings?passenger=email — reservas do passageiro em caronas que ainda não saíram. */
export async function GET(request: Request) {
  try {
    const sql = getSql();
    await ensureTables(sql);

    const passenger = (new URL(request.url).searchParams.get("passenger") ?? "").trim();
    if (!passenger) {
      return Response.json({ error: "Informe o passageiro" }, { status: 400 });
    }

    const rides = await sql`
      SELECT
        r.id, r.driver_name, r.driver_email,
        r.origin_address, r.origin_latitude, r.origin_longitude,
        r.destination_address, r.destination_latitude, r.destination_longitude,
        r.departure_at, r.seats, r.booked_seats, r.price::float8 AS price, r.created_at,
        true AS booked_by_me, b.id AS booking_id
      FROM bookings b
      JOIN rides r ON r.id = b.ride_id
      WHERE b.passenger_email = ${passenger} AND r.departure_at >= NOW()
      ORDER BY r.departure_at ASC
    `;

    return Response.json({ data: rides });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Erro ao buscar reservas" }, { status: 500 });
  }
}

/** DELETE /(api)/bookings?ride_id=1&passenger=email — cancela a reserva e devolve a vaga. */
export async function DELETE(request: Request) {
  try {
    const sql = getSql();
    await ensureTables(sql);

    const params = new URL(request.url).searchParams;
    const rideId = Number(params.get("ride_id"));
    const email = (params.get("passenger") ?? "").trim();

    if (!Number.isInteger(rideId) || rideId <= 0 || !email) {
      return Response.json({ error: "Dados do cancelamento incompletos" }, { status: 400 });
    }

    const result = await sql`
      WITH removed AS (
        DELETE FROM bookings
        WHERE ride_id = ${rideId} AND passenger_email = ${email}
        RETURNING ride_id
      )
      UPDATE rides
      SET booked_seats = GREATEST(booked_seats - 1, 0)
      WHERE id IN (SELECT ride_id FROM removed)
      RETURNING id
    `;

    if (result.length === 0) {
      return Response.json({ error: "Reserva não encontrada" }, { status: 404 });
    }

    return Response.json({ data: { ok: true } });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Erro ao cancelar a reserva" }, { status: 500 });
  }
}
