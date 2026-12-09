const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const {
  URI_MONGODB,
  MONGODB_LOCAL,
  MONGODB_FALLBACK_LOCAL,
  CAMINHO_DADOS_MONGODB,
} = require('./ambiente');

let servidorMongoLocal = null;


async function conectarMongoLocal() {
  if (!servidorMongoLocal) {
    const caminhoDados = path.isAbsolute(CAMINHO_DADOS_MONGODB)
      ? CAMINHO_DADOS_MONGODB
      : path.resolve(__dirname, '../../', CAMINHO_DADOS_MONGODB);
    fs.mkdirSync(caminhoDados, { recursive: true });

    const { MongoMemoryServer } = require('mongodb-memory-server');
    servidorMongoLocal = await MongoMemoryServer.create({
      instance: {
        port: 27017,
        dbName: 'tarefas_hibrido',
        dbPath: caminhoDados,
        storageEngine: 'wiredTiger',
      },
    });
  }

  const uriLocal = servidorMongoLocal.getUri('tarefas_hibrido');
  await mongoose.connect(uriLocal);
  console.log(`MongoDB local embutido ativo em ${uriLocal}`);
  return mongoose.connection;
}

/**
 * [BANCO NÃO RELACIONAL - MONGODB]
 * Estabelece a conexão com o MongoDB via Mongoose para armazenar
 * detalhes flexíveis e a árvore aninhada de subtarefas de cada tarefa.
 */
async function conectarMongoDB(uriCustomizada) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (uriCustomizada) {
    await mongoose.connect(uriCustomizada);
    return mongoose.connection;
  }

  if (MONGODB_LOCAL) {
    return conectarMongoLocal();
  }

  try {
    await mongoose.connect(URI_MONGODB, { serverSelectionTimeoutMS: 5000 });
    return mongoose.connection;
  } catch (erro) {
    await mongoose.disconnect().catch(() => {});

    if (!MONGODB_FALLBACK_LOCAL) {
      throw erro;
    }

    console.warn(`Aviso: não foi possível conectar ao MongoDB remoto/externo (${erro.message}).`);
    console.warn('Iniciando instância local embutida do MongoDB automaticamente...');
    return conectarMongoLocal();
  }
}

async function desconectarMongoDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  if (servidorMongoLocal) {
    await servidorMongoLocal.stop({ doCleanup: false });
    servidorMongoLocal = null;
  }
}

module.exports = {
  conectarMongoDB,
  desconectarMongoDB,
};
