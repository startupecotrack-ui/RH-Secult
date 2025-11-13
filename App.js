import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  // Login
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginMessage, setLoginMessage] = useState('');

  const USER = 'crh';
  const PASS = 'crh2025';

  // Cadastro de servidor
  const [matricula, setMatricula] = useState('');
  const [nome, setNome] = useState('');
  const [cargo, setCargo] = useState('');
  const [message, setMessage] = useState('');
  const [arquivo, setArquivo] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [servidorId, setServidorId] = useState('');
  const [servidores, setServidores] = useState([]);
  const [documentos, setDocumentos] = useState([]);
  const [selectedServidor, setSelectedServidor] = useState(null);
  const [abaAtiva, setAbaAtiva] = useState('ativos'); // 'ativos' ou 'inativos'
  const [search, setSearch] = useState('');

  // Login
  const handleLogin = () => {
    if (loginUser === USER && loginPass === PASS) {
      setLoggedIn(true);
      setLoginMessage('');
      fetchServidores();
    } else {
      setLoginMessage('Usuário ou senha incorretos');
    }
  };

  useEffect(() => {
    if (loggedIn) fetchServidores();
  }, [loggedIn]);

  const fetchServidores = async () => {
    try {
      const res = await axios.get('http://localhost:5000/servidores');
      setServidores(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const criarServidor = async () => {
    try {
      const res = await axios.post('http://localhost:5000/servidores', { matricula, nome, cargo });
      setMessage(`Servidor ${res.data.nome} criado com sucesso!`);
      setServidorId(res.data.id);
      fetchServidores();
    } catch (err) {
      console.error(err);
      setMessage('Erro ao criar servidor');
    }
  };

  const enviarArquivo = async () => {
    if (!arquivo || !servidorId) {
      setUploadMessage('Selecione um arquivo e crie um servidor primeiro!');
      return;
    }
    const formData = new FormData();
    formData.append('file', arquivo);

    try {
      await axios.post(`http://localhost:5000/documentos/${servidorId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadMessage('Arquivo enviado com sucesso!');
      if (selectedServidor && selectedServidor.id === servidorId) {
        fetchDocumentos(servidorId);
      }
    } catch (err) {
      console.error(err);
      setUploadMessage('Erro ao enviar arquivo');
    }
  };

  const fetchDocumentos = async (id) => {
    try {
      const res = await axios.get(`http://localhost:5000/documentos/${id}`);
      setDocumentos(res.data);
    } catch (err) {
      console.error(err);
      setDocumentos([]);
    }
  };

  const selecionarServidor = (servidor) => {
    setSelectedServidor(servidor);
    setServidorId(servidor.id);
    fetchDocumentos(servidor.id);
  };

  const alterarStatus = async (id, status) => {
    try {
      await axios.patch(`http://localhost:5000/servidores/${id}/status`, { status });
      fetchServidores();
      if (selectedServidor && selectedServidor.id === id) {
        setSelectedServidor({ ...selectedServidor, status });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtrarServidores = () => {
    return servidores.filter(s => 
      s.status === (abaAtiva === 'ativos' ? 'ativo' : 'inativo') &&
      (s.nome.toLowerCase().includes(search.toLowerCase()) ||
       s.matricula.toLowerCase().includes(search.toLowerCase()))
    );
  };

  // Se não estiver logado, mostrar tela de login
  if (!loggedIn) {
    return (
      <div style={{ padding: 20 }}>
        <h2>Login</h2>
        <input 
          placeholder="Usuário" 
          value={loginUser} 
          onChange={e => setLoginUser(e.target.value)} 
        />
        <input 
          placeholder="Senha" 
          type="password" 
          value={loginPass} 
          onChange={e => setLoginPass(e.target.value)} 
        />
        <button onClick={handleLogin}>Entrar</button>
        <p style={{ color: 'red' }}>{loginMessage}</p>
      </div>
    );
  }

  // Se estiver logado, mostrar sistema
  return (
    <div style={{ padding: 20 }}>
      <h2>Cadastro de Servidor</h2>
      <input placeholder="Matrícula" value={matricula} onChange={e => setMatricula(e.target.value)} />
      <input placeholder="Nome" value={nome} onChange={e => setNome(e.target.value)} />
      <input placeholder="Cargo" value={cargo} onChange={e => setCargo(e.target.value)} />
      <button onClick={criarServidor}>Criar</button>
      <p>{message}</p>

      <hr />

      <h2>Upload de Documento</h2>
      <input type="file" onChange={e => setArquivo(e.target.files[0])} />
      <button onClick={enviarArquivo}>Enviar</button>
      <p>{uploadMessage}</p>

      <hr />

      <div>
        <button onClick={() => setAbaAtiva('ativos')} disabled={abaAtiva === 'ativos'}>Ativos</button>
        <button onClick={() => setAbaAtiva('inativos')} disabled={abaAtiva === 'inativos'} style={{ marginLeft: 10 }}>Inativos</button>
      </div>

      <input 
        placeholder="Pesquisar por nome ou matrícula" 
        value={search} 
        onChange={e => setSearch(e.target.value)} 
        style={{ marginTop: 10, marginBottom: 10, width: '100%' }}
      />

      <h2>{abaAtiva === 'ativos' ? 'Servidores Ativos' : 'Servidores Inativos'}</h2>
      <ul>
        {filtrarServidores().map(s => (
          <li key={s.id} style={{ cursor: 'pointer', marginBottom: 5 }}>
            <span onClick={() => selecionarServidor(s)}>
              {s.nome} ({s.matricula}) - {s.cargo}
            </span>
            {' '}
            {abaAtiva === 'ativos' ? (
              <button onClick={() => alterarStatus(s.id, 'inativo')} style={{ marginLeft: 10 }}>Marcar como inativo</button>
            ) : (
              <button onClick={() => alterarStatus(s.id, 'ativo')} style={{ marginLeft: 10 }}>Reativar</button>
            )}
          </li>
        ))}
      </ul>

      {selectedServidor && (
        <div>
          <h3>Documentos de {selectedServidor.nome}</h3>
          <ul>
            {documentos.length === 0 && <li>Nenhum documento enviado</li>}
            {documentos.map((doc, index) => (
              <li key={index}>
                <a href={`http://localhost:5000/uploads/${doc.filename}`} target="_blank" rel="noopener noreferrer">
                  {doc.filename.replace(`${selectedServidor.id}_`, '')}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
