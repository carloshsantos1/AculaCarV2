import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

// Usado só pelas rotas de API (código que roda no servidor).
export type Sql = NeonQueryFunction<false, false>;

export const getSql = (): Sql => neon(process.env.DATABASE_URL!);

let tablesReady = false;

/**
 * Cria (ou atualiza) as tabelas na primeira chamada, para não precisar rodar SQL à mão.
 * - rides: caronas oferecidas. "booked_seats" conta as vagas já reservadas.
 * - bookings: uma reserva por passageiro em cada carona.
 * - messages: mensagens do chat entre dois usuários (identificados pelo e-mail).
 * - recent_places: histórico de destinos escolhidos por cada usuário na Home.
 */
export async function ensureTables(sql: Sql) {
  if (tablesReady) return;

  await sql`
    CREATE TABLE IF NOT EXISTS rides (
      id SERIAL PRIMARY KEY,
      driver_name VARCHAR(100) NOT NULL,
      driver_email VARCHAR(100) NOT NULL,
      origin_address TEXT NOT NULL,
      origin_latitude DOUBLE PRECISION,
      origin_longitude DOUBLE PRECISION,
      destination_address TEXT NOT NULL,
      destination_latitude DOUBLE PRECISION,
      destination_longitude DOUBLE PRECISION,
      departure_at TIMESTAMPTZ NOT NULL,
      seats INT NOT NULL CHECK (seats > 0),
      booked_seats INT NOT NULL DEFAULT 0,
      price NUMERIC(10, 2) NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  // Bancos criados antes da reserva ainda não têm esta coluna.
  await sql`ALTER TABLE rides ADD COLUMN IF NOT EXISTS booked_seats INT NOT NULL DEFAULT 0`;

  await sql`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      ride_id INT NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
      passenger_name VARCHAR(100) NOT NULL,
      passenger_email VARCHAR(100) NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (ride_id, passenger_email)
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      sender_email VARCHAR(100) NOT NULL,
      recipient_email VARCHAR(100) NOT NULL,
      body TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      read_at TIMESTAMPTZ
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS messages_sender_idx ON messages (sender_email, recipient_email, id)`;
  await sql`CREATE INDEX IF NOT EXISTS messages_recipient_idx ON messages (recipient_email, read_at)`;

  await sql`
    CREATE TABLE IF NOT EXISTS recent_places (
      id SERIAL PRIMARY KEY,
      user_email VARCHAR(100) NOT NULL,
      address TEXT NOT NULL,
      latitude DOUBLE PRECISION NOT NULL,
      longitude DOUBLE PRECISION NOT NULL,
      last_used_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (user_email, address)
    )
  `;

  tablesReady = true;
}
