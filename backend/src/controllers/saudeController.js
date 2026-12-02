const { poolMysql } = require('../config/bancoMysql');
const { mongoose } = require('../config/bancoMongo');
const formatarErro = require('../utils/formatarErro');

/**
 * Verifica se a API e as conexões com MySQL e MongoDB estão operacionais.
 */
async function verificarSaude(req, res) {
  let statusMysql = 'desconectado';
  let statusMongodb = 'desconectado';

  try {
    await poolMysql.query('SELECT 1');
    statusMysql = 'conectado';
  } catch (erro) {
    statusMysql = `erro: ${formatarErro(erro)}`;
  }

  if (mongoose.connection.readyState === 1) {
    statusMongodb = 'conectado';
  }

  const tudoOk = statusMysql === 'conectado' && statusMongodb === 'conectado';

  return res.status(tudoOk ? 200 : 503).json({
    aplicacao: 'Treffor API',
    status: tudoOk ? 'online' : 'degradado',
    bancos: {
      mysql: statusMysql,
      mongodb: statusMongodb
    }
  });
}

module.exports = {
  verificarSaude
};
