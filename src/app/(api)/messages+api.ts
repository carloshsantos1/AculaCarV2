import { ensureTables, getSql } from "@/lib/db";

const MAX_BODY_LENGTH = 1000;

/**
 * GET /(api)/messages?user=eu@email
 *   -> lista de conversas: uma linha por pessoa, com a última mensagem e as não lidas.
 * GET /(api)/messages?user=eu@email&with=outro@email[&after=ID]
 *   -> mensagens entre os dois (as 100 mais recentes, ou só as novas depois de "after").
 *      Também marca como lidas as mensagens que a outra pessoa enviou para você.
 */
export async function GET(request: Request) {
  try {
    const sql = getSql();
    await ensureTables(sql);

    const params = new URL(request.url).searchParams;
    const me = (params.get("user") ?? "").trim();
    const other = (params.get("with") ?? "").trim();

    if (!me) {
      return Response.json({ error: "Informe o usuário" }, { status: 400 });
    }

    if (!other) {
      const conversations = await sql`
        WITH convo AS (
          SELECT
            CASE WHEN sender_email = ${me}::text THEN recipient_email ELSE sender_email END AS other_email,
            sender_email, recipient_email, body, created_at, read_at, id
          FROM messages
          WHERE sender_email = ${me}::text OR recipient_email = ${me}::text
        ),
        last_msg AS (
          SELECT DISTINCT ON (other_email) other_email, body, created_at, sender_email
          FROM convo
          ORDER BY other_email, created_at DESC, id DESC
        ),
        unread AS (
          SELECT other_email, COUNT(*)::int AS unread
          FROM convo
          WHERE recipient_email = ${me}::text AND read_at IS NULL
          GROUP BY other_email
        )
        SELECT
          l.other_email AS email,
          COALESCE(u.name, l.other_email) AS name,
          l.body AS last_message,
          l.created_at AS last_at,
          (l.sender_email = ${me}::text) AS last_from_me,
          COALESCE(un.unread, 0) AS unread
        FROM last_msg l
        LEFT JOIN users u ON u.email = l.other_email
        LEFT JOIN unread un ON un.other_email = l.other_email
        ORDER BY l.created_at DESC
      `;

      return Response.json({ data: conversations });
    }

    const afterParam = Number(params.get("after") ?? 0);
    const after = Number.isInteger(afterParam) && afterParam > 0 ? afterParam : 0;

    const messages =
      after > 0
        ? await sql`
            SELECT id, sender_email, recipient_email, body, created_at
            FROM messages
            WHERE ((sender_email = ${me}::text AND recipient_email = ${other}::text)
                OR (sender_email = ${other}::text AND recipient_email = ${me}::text))
              AND id > ${after}
            ORDER BY id ASC
            LIMIT 100
          `
        : await sql`
            SELECT id, sender_email, recipient_email, body, created_at FROM (
              SELECT id, sender_email, recipient_email, body, created_at
              FROM messages
              WHERE (sender_email = ${me}::text AND recipient_email = ${other}::text)
                 OR (sender_email = ${other}::text AND recipient_email = ${me}::text)
              ORDER BY id DESC
              LIMIT 100
            ) recent
            ORDER BY id ASC
          `;

    await sql`
      UPDATE messages
      SET read_at = NOW()
      WHERE recipient_email = ${me}::text AND sender_email = ${other}::text AND read_at IS NULL
    `;

    return Response.json({ data: messages });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Erro ao buscar mensagens" }, { status: 500 });
  }
}

/** POST /(api)/messages  { sender_email, recipient_email, body } */
export async function POST(request: Request) {
  try {
    const sql = getSql();
    await ensureTables(sql);

    const payload = await request.json();
    const sender = String(payload.sender_email ?? "").trim();
    const recipient = String(payload.recipient_email ?? "").trim();
    const body = String(payload.body ?? "").trim();

    if (!sender || !recipient || !body) {
      return Response.json({ error: "Escreva uma mensagem" }, { status: 400 });
    }
    if (sender === recipient) {
      return Response.json({ error: "Você não pode enviar mensagens para si mesmo" }, { status: 400 });
    }
    if (body.length > MAX_BODY_LENGTH) {
      return Response.json(
        { error: `A mensagem pode ter no máximo ${MAX_BODY_LENGTH} caracteres` },
        { status: 400 },
      );
    }

    const people = await sql`SELECT email FROM users WHERE email IN (${sender}, ${recipient})`;
    if (people.length < 2) {
      return Response.json({ error: "Usuário não encontrado" }, { status: 404 });
    }

    const result = await sql`
      INSERT INTO messages (sender_email, recipient_email, body)
      VALUES (${sender}, ${recipient}, ${body})
      RETURNING id, sender_email, recipient_email, body, created_at
    `;

    return Response.json({ data: result[0] }, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Erro ao enviar a mensagem" }, { status: 500 });
  }
}
