const mongoose = require('mongoose');

/**
 * Estabelece a conexão com o MongoDB utilizando o Mongoose.
 */
async function conectarMongo() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/treffor_db';

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000
  });

  console.log('[MongoDB] Conectado com sucesso!');
}

module.exports = {
  conectarMongo,
  mongoose
};
