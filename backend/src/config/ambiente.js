const path = require('path');
const dotenv = require('dotenv');

// Carrega as variáveis de ambiente do arquivo .env na pasta /backend
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  PORTA: Number(process.env.PORT) || 3001,
  SEGREDO_JWT: process.env.JWT_SECRET || 'chave_secreta_estudante_trocar_em_producao',
  URI_MONGODB: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tarefas_hibrido',
  CAMINHO_SQLITE: process.env.SQLITE_PATH || './data/database.sqlite',
};
