const express = require('express');
const { verificarSaude } = require('../controllers/saudeController');

const router = express.Router();

router.get('/', verificarSaude);

module.exports = router;
