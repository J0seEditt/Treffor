const jwt = require('jsonwebtoken');
const { SEGREDO_JWT } = require('../config/ambiente');

/**
 * Middleware de autenticação via JWT.
 * Valida o token Bearer enviado no cabeçalho Authorization e injeta req.usuario.
 */
function autenticacaoMiddleware(req, res, next) {
  const cabecalhoAuth = req.headers.authorization;

  if (!cabecalhoAuth || !cabecalhoAuth.startsWith('Bearer ')) {
    return res.status(401).json({ erro: 'Token de autenticação não fornecido.' });
  }

  const token = cabecalhoAuth.slice(7).trim();

  try {
    const decodificado = jwt.verify(token, SEGREDO_JWT);
    req.usuario = {
      id: Number(decodificado.usuarioId),
      nomeUsuario: decodificado.nomeUsuario,
    };
    return next();
  } catch (erro) {
    return res.status(401).json({ erro: 'Sessão expirada ou token inválido.' });
  }
}

module.exports = autenticacaoMiddleware;
