const express = require('express');
const quadroController = require('../controllers/quadroController');
const tarefaController = require('../controllers/tarefaController');
const { exigirAutenticacao } = require('../middlewares/autenticacaoMiddleware');

const router = express.Router();

// Todas as rotas de quadros exigem usuário autenticado
router.use(exigirAutenticacao);

router.get('/', quadroController.listar);
router.get('/:id', quadroController.buscarPorId);
router.post('/', quadroController.criar);
router.put('/:id', quadroController.atualizar);
router.delete('/:id', quadroController.excluir);

// Rotas de tarefas vinculadas a um quadro
router.get('/:quadroId/tarefas', tarefaController.listarPorQuadro);
router.post('/:quadroId/tarefas', tarefaController.criar);

module.exports = router;
