const { obterBancoSql } = require('../config/sqlite');

/**
 * [BANCO RELACIONAL - SQL]
 * Modelo responsável pelo cadastro e consulta de usuários na tabela SQL `usuarios`.
 */
function criarUsuario(nomeUsuario, senhaHash) {
  const banco = obterBancoSql();
  const comando = banco.prepare(`
    INSERT INTO usuarios (nome_usuario, senha_hash)
    VALUES (?, ?)
  `);
  const resultado = comando.run(nomeUsuario, senhaHash);

  return {
    id: Number(resultado.lastInsertRowid),
    nomeUsuario,
  };
}

function buscarUsuarioPorNome(nomeUsuario) {
  const banco = obterBancoSql();
  const linha = banco
    .prepare(
      'SELECT id, nome_usuario, senha_hash, criado_em FROM usuarios WHERE nome_usuario = ?'
    )
    .get(nomeUsuario);

  if (!linha) return null;

  return {
    id: Number(linha.id),
    nomeUsuario: linha.nome_usuario,
    senhaHash: linha.senha_hash,
    criadoEm: linha.criado_em,
  };
}

function buscarUsuarioPorId(id) {
  const banco = obterBancoSql();
  const linha = banco
    .prepare('SELECT id, nome_usuario, criado_em FROM usuarios WHERE id = ?')
    .get(id);

  if (!linha) return null;

  return {
    id: Number(linha.id),
    nomeUsuario: linha.nome_usuario,
    criadoEm: linha.criado_em,
  };
}

module.exports = {
  criarUsuario,
  buscarUsuarioPorNome,
  buscarUsuarioPorId,
};
