const { obterBancoSql } = require('../config/sqlite');

const PRIORIDADES_VALIDAS = ['Baixa', 'Média', 'Alta'];

function formatarTarefaSql(linha) {
  if (!linha) return null;
  return {
    id: Number(linha.id),
    titulo: linha.titulo,
    prioridade: linha.prioridade,
    concluida: Boolean(linha.concluida),
    usuarioId: Number(linha.usuario_id),
    criadoEm: linha.criado_em,
  };
}

/**
 * [BANCO RELACIONAL - SQL]
 * Lista as tarefas principais do usuário na tabela SQL `tarefas`,
 * aplicando filtros estruturados de prioridade e status diretamente no SQL.
 */
function listarTarefasPorUsuario(usuarioId, { prioridade, status } = {}) {
  const banco = obterBancoSql();
  const condicoes = ['usuario_id = ?'];
  const parametros = [usuarioId];

  if (prioridade && PRIORIDADES_VALIDAS.includes(prioridade)) {
    condicoes.push('prioridade = ?');
    parametros.push(prioridade);
  }

  if (status === 'pendentes') {
    condicoes.push('concluida = 0');
  } else if (status === 'concluidas') {
    condicoes.push('concluida = 1');
  }

  const consulta = `
    SELECT id, titulo, prioridade, concluida, usuario_id, criado_em
    FROM tarefas
    WHERE ${condicoes.join(' AND ')}
    ORDER BY concluida ASC, id DESC
  `;

  const linhas = banco.prepare(consulta).all(...parametros);
  return linhas.map(formatarTarefaSql);
}

/**
 * [BANCO RELACIONAL - SQL]
 * Salva os metadados estruturados da nova tarefa principal na tabela `tarefas`.
 * O ID gerado aqui (lastInsertRowid) será usado como chave de ligação no MongoDB.
 */
function criarTarefa({ titulo, prioridade, usuarioId }) {
  const banco = obterBancoSql();
  const resultado = banco
    .prepare(
      'INSERT INTO tarefas (titulo, prioridade, concluida, usuario_id) VALUES (?, ?, 0, ?)'
    )
    .run(titulo, prioridade, usuarioId);

  return buscarTarefaPorIdEUsuario(Number(resultado.lastInsertRowid), usuarioId);
}

function buscarTarefaPorIdEUsuario(tarefaId, usuarioId) {
  const banco = obterBancoSql();
  const linha = banco
    .prepare(
      'SELECT id, titulo, prioridade, concluida, usuario_id, criado_em FROM tarefas WHERE id = ? AND usuario_id = ?'
    )
    .get(tarefaId, usuarioId);

  return formatarTarefaSql(linha);
}

/**
 * [BANCO RELACIONAL - SQL]
 * Atualiza status de conclusão (ou título/prioridade) da tarefa principal no SQLite.
 */
function atualizarTarefa(tarefaId, usuarioId, { concluida, titulo, prioridade }) {
  const banco = obterBancoSql();
  const existente = buscarTarefaPorIdEUsuario(tarefaId, usuarioId);
  if (!existente) return null;

  const proximaConcluida =
    typeof concluida === 'boolean'
      ? concluida
        ? 1
        : 0
      : existente.concluida
      ? 1
      : 0;
  const proximoTitulo =
    typeof titulo === 'string' && titulo.trim() ? titulo.trim() : existente.titulo;
  const proximaPrioridade = PRIORIDADES_VALIDAS.includes(prioridade)
    ? prioridade
    : existente.prioridade;

  banco
    .prepare(
      `
      UPDATE tarefas
      SET titulo = ?, prioridade = ?, concluida = ?
      WHERE id = ? AND usuario_id = ?
    `
    )
    .run(proximoTitulo, proximaPrioridade, proximaConcluida, tarefaId, usuarioId);

  return buscarTarefaPorIdEUsuario(tarefaId, usuarioId);
}

/**
 * [BANCO RELACIONAL - SQL]
 * Remove o registro estruturado da tarefa principal da tabela SQL `tarefas`.
 */
function excluirTarefa(tarefaId, usuarioId) {
  const banco = obterBancoSql();
  const resultado = banco
    .prepare('DELETE FROM tarefas WHERE id = ? AND usuario_id = ?')
    .run(tarefaId, usuarioId);

  return resultado.changes > 0;
}

module.exports = {
  PRIORIDADES_VALIDAS,
  listarTarefasPorUsuario,
  criarTarefa,
  buscarTarefaPorIdEUsuario,
  atualizarTarefa,
  excluirTarefa,
};
