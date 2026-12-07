const express = require('express');
const autenticacaoMiddleware = require('../middlewares/autenticacaoMiddleware');
const tarefaControlador = require('../controladores/tarefaControlador');

const roteador = express.Router();

// Todas as rotas de tarefas exigem autenticação JWT
roteador.use(autenticacaoMiddleware);

roteador.get('/', tarefaControlador.listarTarefas);
roteador.post('/', tarefaControlador.criarTarefa);
roteador.patch('/:id', tarefaControlador.atualizarTarefa);
roteador.delete('/:id', tarefaControlador.excluirTarefa);

// Rotas específicas dos dados armazenados no MongoDB (detalhes flexíveis + árvore de subtarefas)
roteador.patch('/:id/detalhes', tarefaControlador.atualizarDetalhesTarefa);
roteador.post('/:id/subtarefas', tarefaControlador.adicionarSubtarefa);
roteador.patch('/:id/subtarefas/:subtarefaId', tarefaControlador.alternarSubtarefa);
roteador.delete('/:id/subtarefas/:subtarefaId', tarefaControlador.excluirSubtarefa);

module.exports = roteador;
