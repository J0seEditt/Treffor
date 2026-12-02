const express = require('express');
const autenticacaoController = require('../controllers/autenticacaoController');
const { exigirAutenticacao } = require('../middlewares/autenticacaoMiddleware');

const router = express.Router();

router.post('/cadastro', autenticacaoController.cadastrar);
router.post('/login', autenticacaoController.login);
router.post('/logout', exigirAutenticacao, autenticacaoController.logout);
router.get('/perfil', exigirAutenticacao, autenticacaoController.perfil);

module.exports = router;
