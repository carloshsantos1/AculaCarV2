import { ensureTables, getSql } from "@/lib/db";

// Escapa %, _ e \ para o texto digitado ser tratado como texto comum no ILIKE.
const escapeLike = (text: string) => text.replace(/[\\%_]/g, "\\$&");

const toNumberOrNull = (value: unknown) => {
  const n = Number(value);
  return value === null || value === undefined || value === "" || !Number.isFinite(n)
    ? null
    : n;
};

/**
 * GET /(api)/rides?origin=...&destination=...&driver=email
 * - origin / destination: filtram por parte do endereço (sem diferenciar maiúsculas).
 * - driver: devolve as caronas desse motorista (inclusive as passadas).
 * - passenger: e-mail de quem está olhando, para marcar as caronas que ele já reservou.
 * Sem "driver", só aparecem caronas que ainda não saíram.
 */
export async function GET(request: Request) {
  try {
    const sql = getSql();
    await ensureTables(sql);

    const params = new URL(request.url).searchParams;
    const origin = escapeLike((params.get("origin") ?? "").trim());
    const destination = escapeLike((params.get("destination") ?? "").trim());
    const driver = (params.get("driver") ?? "").trim();
    const passenger = (params.get("passenger") ?? "").trim();

    const rides = await sql`
      SELECT
        id, driver_name, driver_email,
        origin_address, origin_latitude, origin_longitude,
        destination_address, destination_latitude, destination_longitude,
        departure_at, seats, booked_seats, price::float8 AS price, created_at,
        EXISTS (
          SELECT 1 FROM bookings b
          WHERE b.ride_id = rides.id AND b.passenger_email = ${passenger}::text
        ) AS booked_by_me
      FROM rides
      WHERE (${driver}::text <> '' OR departure_at >= NOW())
        AND (${driver}::text = '' OR driver_email = ${driver}::text)
        AND (${origin}::text = '' OR origin_address ILIKE '%' || ${origin}::text || '%')
        AND (${destination}::text = '' OR destination_address ILIKE '%' || ${destination}::text || '%')
      ORDER BY departure_at ASC
      LIMIT 50
    `;

    return Response.json({ data: rides });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Erro ao buscar caronas" }, { status: 500 });
  }
}

/** POST /(api)/rides — publica uma nova carona. */
export async function POST(request: Request) {
  try {
    const sql = getSql();
    await ensureTables(sql);

    const body = await request.json();
    const {
      driver_name,
      driver_email,
      origin_address,
      destination_address,
      departure_at,
    } = body;

    if (!driver_name || !driver_email || !origin_address || !destination_address || !departure_at) {
      return Response.json({ error: "Preencha todos os campos da carona" }, { status: 400 });
    }

    const departure = new Date(departure_at);
    if (isNaN(departure.getTime())) {
      return Response.json({ error: "Data ou horário inválido" }, { status: 400 });
    }
    if (departure.getTime() < Date.now() - 60_000) {
      return Response.json({ error: "A saída precisa ser em uma data futura" }, { status: 400 });
    }

    const seats = Number(body.seats);
    if (!Number.isInteger(seats) || seats < 1 || seats > 8) {
      return Response.json({ error: "O número de vagas deve ser de 1 a 8" }, { status: 400 });
    }

    const price = Number(body.price ?? 0);
    if (!Number.isFinite(price) || price < 0 || price > 10000) {
      return Response.json({ error: "Valor inválido" }, { status: 400 });
    }

    const result = await sql`
      INSERT INTO rides (
        driver_name, driver_email,
        origin_address, origin_latitude, origin_longitude,
        destination_address, destination_latitude, destination_longitude,
        departure_at, seats, price
      )
      VALUES (
        ${driver_name}, ${driver_email},
        ${origin_address}, ${toNumberOrNull(body.origin_latitude)}, ${toNumberOrNull(body.origin_longitude)},
        ${destination_address}, ${toNumberOrNull(body.destination_latitude)}, ${toNumberOrNull(body.destination_longitude)},
        ${departure.toISOString()}, ${seats}, ${price}
      )
      RETURNING id, driver_name, driver_email, origin_address, destination_address,
                departure_at, seats, booked_seats, price::float8 AS price
    `;

    return Response.json({ data: result[0] }, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Erro ao criar carona" }, { status: 500 });
  }
}
