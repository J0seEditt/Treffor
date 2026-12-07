const express = require('express');
const cors = require('cors');
const autenticacaoRotas = require('./rotas/autenticacaoRotas');
const tarefaRotas = require('./rotas/tarefaRotas');

const app = express();

app.use(cors());
app.use(express.json());

// Rota simples de verificação de funcionamento da API
app.get('/api/saude', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/autenticacao', autenticacaoRotas);
app.use('/api/tarefas', tarefaRotas);

// Tratamento global de erros
app.use((erro, req, res, _next) => {
  console.error('[Erro na API]', erro);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
});

module.exports = app;
