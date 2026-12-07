const mongoose = require('mongoose');
const { URI_MONGODB } = require('./ambiente');

/**
 * [BANCO NÃO RELACIONAL - MONGODB]
 * Estabelece a conexão com o MongoDB via Mongoose para armazenar
 * detalhes flexíveis e a árvore aninhada de subtarefas de cada tarefa.
 */
async function conectarMongoDB(uriCustomizada) {
  const uri = uriCustomizada || URI_MONGODB;

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  await mongoose.connect(uri);
  return mongoose.connection;
}

async function desconectarMongoDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = {
  conectarMongoDB,
  desconectarMongoDB,
};
