const { poolMysql } = require('../config/bancoMysql');

/**
 * Lista todos os quadros pertencentes ao usuário autenticado.
 */
async function listarPorUsuario(usuarioId) {
  const sql = `
    SELECT id, titulo, descricao, cor, usuario_id, criado_em, atualizado_em
    FROM quadros
    WHERE usuario_id = ?
    ORDER BY criado_em DESC
  `;
  const [linhas] = await poolMysql.execute(sql, [usuarioId]);
  return linhas;
}

/**
 * Busca um quadro específico garantindo que ele pertença ao usuário informado.
 */
async function buscarPorIdEUsuario(id, usuarioId) {
  const sql = `
    SELECT id, titulo, descricao, cor, usuario_id, criado_em, atualizado_em
    FROM quadros
    WHERE id = ? AND usuario_id = ?
    LIMIT 1
  `;
  const [linhas] = await poolMysql.execute(sql, [id, usuarioId]);
  return linhas[0] || null;
}

/**
 * Cria um novo quadro vinculado ao usuário no MySQL.
 */
async function criarQuadro({ titulo, descricao, cor, usuarioId }) {
  const sql = `
    INSERT INTO quadros (titulo, descricao, cor, usuario_id)
    VALUES (?, ?, ?, ?)
  `;
  const [resultado] = await poolMysql.execute(sql, [titulo, descricao, cor, usuarioId]);
  return buscarPorIdEUsuario(resultado.insertId, usuarioId);
}

/**
 * Atualiza os dados de um quadro pertencente ao usuário.
 */
async function atualizarQuadro(id, usuarioId, { titulo, descricao, cor }) {
  const sql = `
    UPDATE quadros
    SET titulo = ?, descricao = ?, cor = ?
    WHERE id = ? AND usuario_id = ?
  `;
  await poolMysql.execute(sql, [titulo, descricao, cor, id, usuarioId]);
  return buscarPorIdEUsuario(id, usuarioId);
}

/**
 * Exclui um quadro pertencente ao usuário. Retorna true se algum registro foi removido.
 */
async function excluirQuadro(id, usuarioId) {
  const sql = 'DELETE FROM quadros WHERE id = ? AND usuario_id = ?';
  const [resultado] = await poolMysql.execute(sql, [id, usuarioId]);
  return resultado.affectedRows > 0;
}

module.exports = {
  listarPorUsuario,
  buscarPorIdEUsuario,
  criarQuadro,
  atualizarQuadro,
  excluirQuadro
};
