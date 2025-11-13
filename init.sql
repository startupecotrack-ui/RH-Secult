CREATE TABLE servidores (
  id SERIAL PRIMARY KEY,
  matricula VARCHAR(50) UNIQUE NOT NULL,
  nome VARCHAR(200),
  cargo VARCHAR(100)
);

CREATE TABLE documentos (
  id SERIAL PRIMARY KEY,
  servidor_id INT REFERENCES servidores(id) ON DELETE CASCADE,
  filename VARCHAR(500),
  upload_at TIMESTAMP DEFAULT now()
);
