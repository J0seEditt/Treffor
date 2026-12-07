const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const { CAMINHO_SQLITE } = require('./ambiente');

// Instância única da conexão com o banco relacional SQLite
let bancoSql = null;

/**
 * [BANCO RELACIONAL - SQL]
 * Inicializa a conexão com o SQLite e cria as tabelas relacionais:
 * - usuarios: cadastro e autenticação dos usuários
 * - tarefas: metadados estruturados das tarefas principais vinculados ao usuário (FK)
 */
function iniciarBancoSql(caminhoCustomizado) {
  if (bancoSql) {
    return bancoSql;
  }

  const caminhoAlvo = caminhoCustomizado || CAMINHO_SQLITE;

  if (caminhoAlvo !== ':memory:') {
    const caminhoResolvido = path.isAbsolute(caminhoAlvo)
      ? caminhoAlvo
      : path.resolve(__dirname, '../../', caminhoAlvo);
    fs.mkdirSync(path.dirname(caminhoResolvido), { recursive: true });
    bancoSql = new DatabaseSync(caminhoResolvido);
  } else {
    bancoSql = new DatabaseSync(':memory:');
  }

  // Garante integridade referencial das chaves estrangeiras (FOREIGN KEY)
  bancoSql.exec('PRAGMA foreign_keys = ON;');
  if (caminhoAlvo !== ':memory:') {
    bancoSql.exec('PRAGMA journal_mode = WAL;');
  }

  // Tabela relacional de usuários (autenticação)
  bancoSql.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome_usuario TEXT NOT NULL UNIQUE COLLATE NOCASE,
      senha_hash TEXT NOT NULL,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Tabela relacional das tarefas principais (metadados estruturados)
  // Os detalhes flexíveis e a árvore de subtarefas ficam no MongoDB ligados por tarefas.id
  bancoSql.exec(`
    CREATE TABLE IF NOT EXISTS tarefas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      prioridade TEXT NOT NULL CHECK (prioridade IN ('Baixa', 'Média', 'Alta')),
      concluida INTEGER NOT NULL DEFAULT 0 CHECK (concluida IN (0, 1)),
      usuario_id INTEGER NOT NULL,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    );
  `);

  return bancoSql;
}

function obterBancoSql() {
  if (!bancoSql) {
    return iniciarBancoSql();
  }
  return bancoSql;
}

function fecharBancoSql() {
  if (bancoSql) {
    bancoSql.close();
    bancoSql = null;
  }
}

module.exports = {
  iniciarBancoSql,
  obterBancoSql,
  fecharBancoSql,
};
