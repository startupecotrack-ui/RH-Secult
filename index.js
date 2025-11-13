const express = require('express');
const app = express();
const port = 5000;
const cors = require('cors');
const { Pool } = require('pg');
const fileUpload = require('express-fileupload');
const path = require('path');
const fs = require('fs');

app.use(cors());
app.use(express.json());
app.use(fileUpload());

const pool = new Pool({
  host: 'db',
  user: 'rhuser',
  password: 'rhpass',
  database: 'rhdb',
});

// Cria a pasta uploads se não existir
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Teste de API
app.get('/', (req, res) => res.send('API RH funcionando!'));

// Criar servidor
app.post('/servidores', async (req, res) => {
  const { matricula, nome, cargo } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO servidores(matricula, nome, cargo) VALUES($1, $2, $3) RETURNING *',
      [matricula, nome, cargo]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send('Erro ao criar servidor');
  }
});

// Listar todos os servidores
app.get('/servidores', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM servidores ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Erro ao listar servidores');
  }
});

// Upload de documento
app.post('/documentos/:id', async (req, res) => {
  const servidor_id = req.params.id;
  if (!req.files || !req.files.file) return res.status(400).send('Nenhum arquivo enviado');

  const file = req.files.file;
  const uploadPath = path.join(uploadDir, `${servidor_id}_${file.name}`);

  file.mv(uploadPath, async (err) => {
    if (err) return res.status(500).send(err);
    // Salvar no banco
    await pool.query(
      'INSERT INTO documentos(servidor_id, filename) VALUES($1, $2)',
      [servidor_id, `${servidor_id}_${file.name}`]
    );
    res.send('Arquivo enviado com sucesso!');
  });
});

// Listar documentos de um servidor
app.get('/documentos/:id', async (req, res) => {
  const servidor_id = req.params.id;
  try {
    const result = await pool.query('SELECT * FROM documentos WHERE servidor_id=$1', [servidor_id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send([]);
  }
});

// Servir arquivos estáticos da pasta uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.listen(port, () => console.log(`Backend rodando na porta ${port}`));
