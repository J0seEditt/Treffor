const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
const { testarConexaoMysql } = require('./config/bancoMysql');
const { conectarMongo } = require('./config/bancoMongo');
const saudeRoutes = require('./routes/saudeRoutes');
const autenticacaoRoutes = require('./routes/autenticacaoRoutes');
const quadroRoutes = require('./routes/quadroRoutes');
const tarefaRoutes = require('./routes/tarefaRoutes');
const formatarErro = require('./utils/formatarErro');

const app = express();
const PORTA = Number(process.env.PORTA) || 3001;

// Middlewares globais
app.use(cors());
app.use(express.json());

// Rota raiz informativa
app.get('/', (req, res) => {
  res.json({
    mensagem: 'Bem-vindo à API do Treffor!',
    saude: '/api/saude'
  });
});

// Rotas da API
app.use('/api/saude', saudeRoutes);
app.use('/api/autenticacao', autenticacaoRoutes);
app.use('/api/quadros', quadroRoutes);
app.use('/api/tarefas', tarefaRoutes);

// Tratamento para rotas não encontradas (404)
app.use((req, res) => {
  res.status(404).json({
    erro: 'Rota não encontrada.'
  });
});

// Middleware global para tratamento de erros inesperados
app.use((err, req, res, next) => {
  console.error('[Erro Interno]', err);
  res.status(500).json({
    erro: 'Erro interno no servidor.'
  });
});

/**
 * Conecta aos bancos de dados e só inicia o servidor HTTP se ambos estiverem prontos.
 */
async function iniciarServidor() {
  try {
    await testarConexaoMysql();
  } catch (erro) {
    console.error('[Falha no MySQL] Não foi possível conectar ao MySQL.');
    console.error('Detalhe:', formatarErro(erro));
    console.error('Verifique se o serviço do MySQL está ativo e confira backend/.env.');
    process.exit(1);
  }

  try {
    await conectarMongo();
  } catch (erro) {
    console.error('[Falha no MongoDB] Não foi possível conectar ao MongoDB.');
    console.error('Detalhe:', formatarErro(erro));
    console.error('Verifique se o serviço do MongoDB está ativo e confira MONGODB_URI em backend/.env.');
    process.exit(1);
  }

  app.listen(PORTA, () => {
    console.log(`[Servidor] Treffor API rodando em http://localhost:${PORTA}`);
  });
}

iniciarServidor();
