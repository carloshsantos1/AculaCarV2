-- Tabelas usadas pelas caronas e reservas.
-- Observação: as rotas de API (via lib/db.ts) já criam e atualizam estas tabelas sozinhas
-- na primeira chamada. Este arquivo existe só como documentação (e para os exemplos opcionais abaixo).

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
);

-- Uma reserva por passageiro em cada carona.
-- Em rides, "booked_seats" conta as vagas reservadas (vagas livres = seats - booked_seats).
CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  ride_id INT NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
  passenger_name VARCHAR(100) NOT NULL,
  passenger_email VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (ride_id, passenger_email)
);

-- Chat: mensagens entre dois usuários (identificados pelo e-mail). read_at vazio = não lida.
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  sender_email VARCHAR(100) NOT NULL,
  recipient_email VARCHAR(100) NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS messages_sender_idx ON messages (sender_email, recipient_email, id);
CREATE INDEX IF NOT EXISTS messages_recipient_idx ON messages (recipient_email, read_at);

-- Histórico de destinos escolhidos na Home (as rotas guardam só os 10 mais recentes por usuário).
CREATE TABLE IF NOT EXISTS recent_places (
  id SERIAL PRIMARY KEY,
  user_email VARCHAR(100) NOT NULL,
  address TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  last_used_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_email, address)
);

-- Se a tabela rides já existia (criada antes da reserva), rode também:
-- ALTER TABLE rides ADD COLUMN IF NOT EXISTS booked_seats INT NOT NULL DEFAULT 0;

-- (Opcional) Caronas de exemplo com datas relativas a "agora", para a lista não ficar vazia.
INSERT INTO rides (
  driver_name, driver_email,
  origin_address, origin_latitude, origin_longitude,
  destination_address, destination_latitude, destination_longitude,
  departure_at, seats, price
) VALUES
  ('Mariana Souza', 'mariana@exemplo.com',
   'Terminal Tietê, São Paulo', -23.5167, -46.6258,
   'Rodoviária de Campinas', -22.9055, -47.0770,
   NOW() + INTERVAL '1 day', 3, 25.00),
  ('Rafael Lima', 'rafael@exemplo.com',
   'Aeroporto de Guarulhos, Guarulhos', -23.4356, -46.4731,
   'Avenida Paulista, São Paulo', -23.5614, -46.6559,
   NOW() + INTERVAL '2 days', 2, 40.00),
  ('Camila Ferreira', 'camila@exemplo.com',
   'Centro, Campinas', -22.9056, -47.0608,
   'Terminal Tietê, São Paulo', -23.5167, -46.6258,
   NOW() + INTERVAL '3 days', 4, 0);
