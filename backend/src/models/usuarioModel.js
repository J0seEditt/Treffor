const { poolMysql } = require('../config/bancoMysql');

/**
 * Busca um usuário pelo e-mail (inclui senha_hash apenas para validação de login).
 */
async function buscarPorEmail(email) {
  const sql = 'SELECT id, nome, email, senha_hash, criado_em FROM usuarios WHERE email = ? LIMIT 1';
  const [linhas] = await poolMysql.execute(sql, [email]);
  return linhas[0] || null;
}

/**
 * Busca um usuário pelo ID sem retornar a senha.
 */
async function buscarPorId(id) {
  const sql = 'SELECT id, nome, email, criado_em FROM usuarios WHERE id = ? LIMIT 1';
  const [linhas] = await poolMysql.execute(sql, [id]);
  return linhas[0] || null;
}

/**
 * Insere um novo usuário no MySQL e retorna seus dados públicos.
 */
async function criarUsuario({ nome, email, senhaHash }) {
  const sql = 'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)';
  const [resultado] = await poolMysql.execute(sql, [nome, email, senhaHash]);

  return {
    id: resultado.insertId,
    nome,
    email
  };
}

module.exports = {
  buscarPorEmail,
  buscarPorId,
  criarUsuario
};
