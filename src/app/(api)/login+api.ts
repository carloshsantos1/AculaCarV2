import { neon } from "@neondatabase/serverless";

export async function POST(request: Request) {
  try {
    const sql = neon(process.env.DATABASE_URL!);
    const { email, password } = await request.json();

    if (!email || !password) {
      return Response.json({ error: "Preencha email e senha" }, { status: 400 });
    }

    const result = await sql`
      SELECT id, name, email
      FROM users
      WHERE email = ${email} AND password = ${password}
    `;

    if (result.length === 0) {
      return Response.json({ error: "E-mail ou senha incorretos" }, { status: 401 });
    }

    return Response.json({ data: result[0] }, { status: 200 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Erro ao fazer login" }, { status: 500 });
  }
}