import { ensureTables, getSql } from "@/lib/db";

// Escapa %, _ e \ para o texto digitado ser tratado como texto comum no ILIKE.
const escapeLike = (text: string) => text.replace(/[\\%_]/g, "\\$&");

/**
 * GET /(api)/contacts?exclude=eu@email&q=texto
 * Lista os outros usuários cadastrados, para iniciar uma conversa. Nunca devolve a senha.
 */
export async function GET(request: Request) {
  try {
    const sql = getSql();
    await ensureTables(sql);

    const params = new URL(request.url).searchParams;
    const exclude = (params.get("exclude") ?? "").trim();
    const query = escapeLike((params.get("q") ?? "").trim());

    const contacts = await sql`
      SELECT id, name, email
      FROM users
      WHERE email <> ${exclude}::text
        AND (${query}::text = ''
             OR name ILIKE '%' || ${query}::text || '%'
             OR email ILIKE '%' || ${query}::text || '%')
      ORDER BY name ASC
      LIMIT 30
    `;

    return Response.json({ data: contacts });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Erro ao buscar contatos" }, { status: 500 });
  }
}
