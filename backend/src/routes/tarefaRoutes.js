const express = require('express');
const tarefaController = require('../controllers/tarefaController');
const subtarefaController = require('../controllers/subtarefaController');
const { exigirAutenticacao } = require('../middlewares/autenticacaoMiddleware');

const router = express.Router();

router.use(exigirAutenticacao);

// Rotas de tarefas
router.get('/:id', tarefaController.buscarPorId);
router.put('/:id', tarefaController.atualizar);
router.patch('/:id/status', tarefaController.atualizarStatus);
router.delete('/:id', tarefaController.excluir);

// Rotas de subtarefas embutidas na tarefa
router.post('/:tarefaId/subtarefas', subtarefaController.criar);
router.put('/:tarefaId/subtarefas/:subtarefaId', subtarefaController.atualizar);
router.patch('/:tarefaId/subtarefas/:subtarefaId/status', subtarefaController.atualizarStatus);
router.delete('/:tarefaId/subtarefas/:subtarefaId', subtarefaController.excluir);

module.exports = router;
