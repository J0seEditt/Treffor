const mysql = require('mysql2/promise');

/**
 * Pool de conexões com o MySQL.
 * O pool reutiliza conexões abertas em vez de abrir e fechar uma conexão a cada requisição.
 */
const poolMysql = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  port: Number(process.env.MYSQL_PORT) || 3306,
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'treffor_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

/**
 * Executa uma consulta simples para confirmar que o MySQL está acessível.
 */
async function testarConexaoMysql() {
  const conexao = await poolMysql.getConnection();
  try {
    await conexao.query('SELECT 1');
    console.log('[MySQL] Conectado com sucesso ao banco:', process.env.MYSQL_DATABASE || 'treffor_db');
  } finally {
    conexao.release();
  }
}

module.exports = {
  poolMysql,
  testarConexaoMysql
};
