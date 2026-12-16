import { ensureTables, getSql } from "@/lib/db";

const MAX_SAVED = 10;

/** GET /(api)/recent-places?email=... — destinos usados recentemente, do mais novo para o mais antigo. */
export async function GET(request: Request) {
  try {
    const sql = getSql();
    await ensureTables(sql);

    const email = (new URL(request.url).searchParams.get("email") ?? "").trim();
    if (!email) {
      return Response.json({ error: "Informe o usuário" }, { status: 400 });
    }

    const places = await sql`
      SELECT id, address, latitude, longitude, last_used_at
      FROM recent_places
      WHERE user_email = ${email}
      ORDER BY last_used_at DESC, id DESC
      LIMIT ${MAX_SAVED}
    `;

    return Response.json({ data: places });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Erro ao buscar locais recentes" }, { status: 500 });
  }
}

/**
 * POST /(api)/recent-places  { email, address, latitude, longitude }
 * Salva o local; se já existir, só atualiza a data de uso (sobe para o topo da lista).
 * Mantém apenas os 10 mais recentes de cada usuário.
 */
export async function POST(request: Request) {
  try {
    const sql = getSql();
    await ensureTables(sql);

    const body = await request.json();
    const email = String(body.email ?? "").trim();
    const address = String(body.address ?? "").trim();
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);

    if (!email || !address || address.length > 300) {
      return Response.json({ error: "Dados do local incompletos" }, { status: 400 });
    }
    if (
      !Number.isFinite(latitude) || Math.abs(latitude) > 90 ||
      !Number.isFinite(longitude) || Math.abs(longitude) > 180
    ) {
      return Response.json({ error: "Coordenadas inválidas" }, { status: 400 });
    }

    const result = await sql`
      INSERT INTO recent_places (user_email, address, latitude, longitude)
      VALUES (${email}, ${address}, ${latitude}, ${longitude})
      ON CONFLICT (user_email, address)
      DO UPDATE SET last_used_at = NOW(), latitude = EXCLUDED.latitude, longitude = EXCLUDED.longitude
      RETURNING id, address, latitude, longitude, last_used_at
    `;

    await sql`
      DELETE FROM recent_places
      WHERE user_email = ${email}
        AND id NOT IN (
          SELECT id FROM recent_places
          WHERE user_email = ${email}
          ORDER BY last_used_at DESC, id DESC
          LIMIT ${MAX_SAVED}
        )
    `;

    return Response.json({ data: result[0] }, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Erro ao salvar o local" }, { status: 500 });
  }
}

/** DELETE /(api)/recent-places?email=...&id=3 (um local) ou ?email=...&all=1 (limpa tudo). */
export async function DELETE(request: Request) {
  try {
    const sql = getSql();
    await ensureTables(sql);

    const params = new URL(request.url).searchParams;
    const email = (params.get("email") ?? "").trim();
    if (!email) {
      return Response.json({ error: "Informe o usuário" }, { status: 400 });
    }

    if (params.get("all") === "1") {
      await sql`DELETE FROM recent_places WHERE user_email = ${email}`;
      return Response.json({ data: { ok: true } });
    }

    const id = Number(params.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
      return Response.json({ error: "Local inválido" }, { status: 400 });
    }

    const removed = await sql`
      DELETE FROM recent_places WHERE id = ${id} AND user_email = ${email} RETURNING id
    `;
    if (removed.length === 0) {
      return Response.json({ error: "Local não encontrado" }, { status: 404 });
    }

    return Response.json({ data: { ok: true } });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Erro ao remover o local" }, { status: 500 });
  }
}
