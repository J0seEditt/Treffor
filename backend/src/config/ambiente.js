const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

module.exports = {
  PORTA: Number(process.env.PORT) || 3001,
  SEGREDO_JWT: process.env.JWT_SECRET || 'chave_secreta_estudante_trocar_em_producao',
  URI_MONGODB: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tarefas_hibrido',
  MONGODB_LOCAL:
    process.env.MONGODB_LOCAL === 'true' ||
    process.argv.includes('--local') ||
    process.env.MONGODB_URI === 'local',
  MONGODB_FALLBACK_LOCAL:
    process.env.NODE_ENV !== 'production' && process.env.MONGODB_FALLBACK_LOCAL !== 'false',
  CAMINHO_DADOS_MONGODB: process.env.MONGODB_DATA_PATH || './data/mongodb',
  CAMINHO_SQLITE: process.env.SQLITE_PATH || './data/database.sqlite',
};
