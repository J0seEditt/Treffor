const express = require('express');
const { registrar, entrar } = require('../controladores/autenticacaoControlador');

const roteador = express.Router();

roteador.post('/registrar', registrar);
roteador.post('/entrar', entrar);

module.exports = roteador;
