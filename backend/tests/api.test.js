const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../src/app');
const { iniciarBancoSql, obterBancoSql, fecharBancoSql } = require('../src/config/sqlite');
const { conectarMongoDB, desconectarMongoDB } = require('../src/config/mongodb');
const { DetalhesTarefa } = require('../src/modelos/detalhesTarefaMongoModelo');

describe('Integração Híbrida SQLite + MongoDB (API)', () => {
  let mongod;
  let servidor;
  let urlBase;
  let tokenUsuarioA;
  let tokenUsuarioB;
  let tarefaCriadaId;
  let subtarefaNivel1Id;
  let subtarefaNivel2Id;
  let subtarefaNivel3Id;

  before(async () => {
    mongod = await MongoMemoryServer.create();
    await conectarMongoDB(mongod.getUri());
    iniciarBancoSql(':memory:');

    await new Promise((resolve) => {
      servidor = app.listen(0, '127.0.0.1', () => {
        const { port } = servidor.address();
        urlBase = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (servidor) {
      await new Promise((resolve) => servidor.close(resolve));
    }
    fecharBancoSql();
    await desconectarMongoDB();
    if (mongod) {
      await mongod.stop();
    }
  });

  it('responde na rota de verificação da API', async () => {
    const res = await fetch(`${urlBase}/api/saude`);
    assert.equal(res.status, 200);
    const corpo = await res.json();
    assert.equal(corpo.status, 'ok');
  });

  it('cadastra e autentica usuário no banco relacional SQLite gerando JWT', async () => {
    const resCadastro = await fetch(`${urlBase}/api/autenticacao/registrar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nomeUsuario: 'estudante1', senha: '1234' }),
    });
    assert.equal(resCadastro.status, 201);
    const corpoCadastro = await resCadastro.json();
    assert.ok(corpoCadastro.token);
    assert.equal(corpoCadastro.usuario.nomeUsuario, 'estudante1');

    // Verifica que o usuário realmente foi salvo no SQLite
    const usuarioSql = obterBancoSql()
      .prepare('SELECT id, nome_usuario FROM usuarios WHERE nome_usuario = ?')
      .get('estudante1');
    assert.ok(usuarioSql);
    assert.equal(usuarioSql.id, corpoCadastro.usuario.id);

    // Verifica bloqueio de cadastro duplicado
    const resDuplicado = await fetch(`${urlBase}/api/autenticacao/registrar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nomeUsuario: 'estudante1', senha: '1234' }),
    });
    assert.equal(resDuplicado.status, 409);

    // Verifica login com senha incorreta
    const resLoginInvalido = await fetch(`${urlBase}/api/autenticacao/entrar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nomeUsuario: 'estudante1', senha: 'errada' }),
    });
    assert.equal(resLoginInvalido.status, 401);

    // Verifica login correto
    const resLogin = await fetch(`${urlBase}/api/autenticacao/entrar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nomeUsuario: 'estudante1', senha: '1234' }),
    });
    assert.equal(resLogin.status, 200);
    const corpoLogin = await resLogin.json();
    tokenUsuarioA = corpoLogin.token;
    assert.ok(tokenUsuarioA);

    // Cria segundo usuário para testar isolamento entre contas
    const resUsuarioB = await fetch(`${urlBase}/api/autenticacao/registrar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nomeUsuario: 'estudante2', senha: '1234' }),
    });
    assert.equal(resUsuarioB.status, 201);
    tokenUsuarioB = (await resUsuarioB.json()).token;
  });

  it('bloqueia acesso sem JWT válido', async () => {
    const res = await fetch(`${urlBase}/api/tarefas`);
    assert.equal(res.status, 401);
  });

  it('cria tarefa salvando metadados no SQLite e detalhes no MongoDB vinculados pelo ID', async () => {
    const res = await fetch(`${urlBase}/api/tarefas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUsuarioA}`,
      },
      body: JSON.stringify({
        titulo: 'Estudar Arquitetura Híbrida',
        prioridade: 'Alta',
        observacoes: 'Focar na relação tarefaSqlId entre SQLite e MongoDB',
      }),
    });

    assert.equal(res.status, 201);
    const { tarefa } = await res.json();
    tarefaCriadaId = tarefa.id;
    assert.equal(tarefa.titulo, 'Estudar Arquitetura Híbrida');
    assert.equal(tarefa.prioridade, 'Alta');
    assert.equal(tarefa.concluida, false);
    assert.equal(tarefa.observacoes, 'Focar na relação tarefaSqlId entre SQLite e MongoDB');
    assert.deepEqual(tarefa.subtarefas, []);

    // Confirma persistência no SQLite
    const linhaSql = obterBancoSql()
      .prepare('SELECT id, titulo, prioridade, concluida, usuario_id FROM tarefas WHERE id = ?')
      .get(tarefaCriadaId);
    assert.ok(linhaSql);
    assert.equal(linhaSql.titulo, 'Estudar Arquitetura Híbrida');

    // Confirma persistência no MongoDB vinculada ao ID do SQLite
    const docMongo = await DetalhesTarefa.findOne({ tarefaSqlId: tarefaCriadaId }).lean();
    assert.ok(docMongo);
    assert.equal(docMongo.tarefaSqlId, tarefaCriadaId);
    assert.equal(docMongo.observacoes, 'Focar na relação tarefaSqlId entre SQLite e MongoDB');
  });

  it('cria árvore aninhada de subtarefas no MongoDB e alterna conclusão', async () => {
    // Subtarefa nível 1
    const res1 = await fetch(`${urlBase}/api/tarefas/${tarefaCriadaId}/subtarefas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUsuarioA}`,
      },
      body: JSON.stringify({ titulo: 'Parte 1: Banco Relacional' }),
    });
    assert.equal(res1.status, 201);
    const corpo1 = await res1.json();
    assert.equal(corpo1.tarefa.subtarefas.length, 1);
    subtarefaNivel1Id = corpo1.tarefa.subtarefas[0].id;

    // Subtarefa nível 2 (filha da nível 1)
    const res2 = await fetch(`${urlBase}/api/tarefas/${tarefaCriadaId}/subtarefas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUsuarioA}`,
      },
      body: JSON.stringify({
        titulo: 'Criar tabela tarefas com FK',
        subtarefaPaiId: subtarefaNivel1Id,
      }),
    });
    assert.equal(res2.status, 201);
    const corpo2 = await res2.json();
    assert.equal(corpo2.tarefa.subtarefas[0].subtarefas.length, 1);
    subtarefaNivel2Id = corpo2.tarefa.subtarefas[0].subtarefas[0].id;

    // Subtarefa nível 3 (filha da nível 2)
    const res3 = await fetch(`${urlBase}/api/tarefas/${tarefaCriadaId}/subtarefas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUsuarioA}`,
      },
      body: JSON.stringify({
        titulo: 'Validar ON DELETE CASCADE',
        subtarefaPaiId: subtarefaNivel2Id,
      }),
    });
    assert.equal(res3.status, 201);
    const corpo3 = await res3.json();
    assert.equal(corpo3.tarefa.subtarefas[0].subtarefas[0].subtarefas.length, 1);
    subtarefaNivel3Id = corpo3.tarefa.subtarefas[0].subtarefas[0].subtarefas[0].id;

    // Marca a subtarefa de nível 3 como concluída no MongoDB
    const resAlternar = await fetch(
      `${urlBase}/api/tarefas/${tarefaCriadaId}/subtarefas/${subtarefaNivel3Id}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenUsuarioA}`,
        },
        body: JSON.stringify({ concluida: true }),
      }
    );
    assert.equal(resAlternar.status, 200);
    const alternada = await resAlternar.json();
    assert.equal(
      alternada.tarefa.subtarefas[0].subtarefas[0].subtarefas[0].concluida,
      true
    );
  });

  it('atualiza observações flexíveis no MongoDB e status principal no SQLite, aplicando filtros', async () => {
    // Atualiza observações no MongoDB
    const resObservacoes = await fetch(`${urlBase}/api/tarefas/${tarefaCriadaId}/detalhes`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUsuarioA}`,
      },
      body: JSON.stringify({ observacoes: 'Observação atualizada no MongoDB' }),
    });
    assert.equal(resObservacoes.status, 200);
    assert.equal(
      (await resObservacoes.json()).tarefa.observacoes,
      'Observação atualizada no MongoDB'
    );

    // Cria segunda tarefa com prioridade Baixa
    const resSegunda = await fetch(`${urlBase}/api/tarefas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUsuarioA}`,
      },
      body: JSON.stringify({ titulo: 'Ler resumo da aula', prioridade: 'Baixa' }),
    });
    assert.equal(resSegunda.status, 201);

    // Marca a primeira tarefa como concluída no SQLite
    const resConcluir = await fetch(`${urlBase}/api/tarefas/${tarefaCriadaId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUsuarioA}`,
      },
      body: JSON.stringify({ concluida: true }),
    });
    assert.equal(resConcluir.status, 200);
    assert.equal((await resConcluir.json()).tarefa.concluida, true);

    // Filtra apenas tarefas concluídas de prioridade Alta
    const resFiltrada = await fetch(
      `${urlBase}/api/tarefas?prioridade=Alta&status=concluidas`,
      {
        headers: { Authorization: `Bearer ${tokenUsuarioA}` },
      }
    );
    assert.equal(resFiltrada.status, 200);
    const { tarefas } = await resFiltrada.json();
    assert.equal(tarefas.length, 1);
    assert.equal(tarefas[0].id, tarefaCriadaId);
    assert.equal(tarefas[0].subtarefas.length, 1);

    // Filtra apenas pendentes (deve retornar apenas a segunda tarefa)
    const resPendentes = await fetch(`${urlBase}/api/tarefas?status=pendentes`, {
      headers: { Authorization: `Bearer ${tokenUsuarioA}` },
    });
    assert.equal(resPendentes.status, 200);
    const corpoPendentes = await resPendentes.json();
    assert.equal(corpoPendentes.tarefas.length, 1);
    assert.equal(corpoPendentes.tarefas[0].titulo, 'Ler resumo da aula');
  });

  it('impede que outro usuário acesse ou exclua tarefas de outra conta', async () => {
    const resAtualizar = await fetch(`${urlBase}/api/tarefas/${tarefaCriadaId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUsuarioB}`,
      },
      body: JSON.stringify({ concluida: false }),
    });
    assert.equal(resAtualizar.status, 404);

    const resExcluir = await fetch(`${urlBase}/api/tarefas/${tarefaCriadaId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenUsuarioB}` },
    });
    assert.equal(resExcluir.status, 404);
  });

  it('exclui subtarefa do MongoDB e exclui tarefa principal de ambos os bancos', async () => {
    const resExcluirSub = await fetch(
      `${urlBase}/api/tarefas/${tarefaCriadaId}/subtarefas/${subtarefaNivel2Id}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${tokenUsuarioA}` },
      }
    );
    assert.equal(resExcluirSub.status, 200);
    const corpoExcluirSub = await resExcluirSub.json();
    assert.equal(corpoExcluirSub.tarefa.subtarefas[0].subtarefas.length, 0);

    // Exclui tarefa principal (SQLite + MongoDB)
    const resExcluirTarefa = await fetch(`${urlBase}/api/tarefas/${tarefaCriadaId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${tokenUsuarioA}` },
    });
    assert.equal(resExcluirTarefa.status, 200);

    const linhaSql = obterBancoSql()
      .prepare('SELECT * FROM tarefas WHERE id = ?')
      .get(tarefaCriadaId);
    assert.equal(linhaSql, undefined);

    const docMongo = await DetalhesTarefa.findOne({ tarefaSqlId: tarefaCriadaId }).lean();
    assert.equal(docMongo, null);
  });
});
