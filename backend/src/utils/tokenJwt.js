const jwt = require('jsonwebtoken');

function obterSegredoJwt() {
  const segredo = process.env.JWT_SECRET;
  if (!segredo) {
    throw new Error('Variável de ambiente JWT_SECRET não configurada.');
  }
  return segredo;
}

/**
 * Gera um token JWT contendo os dados básicos do usuário autenticado.
 */
function gerarToken(usuario) {
  const payload = {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email
  };

  return jwt.sign(payload, obterSegredoJwt(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d'
  });
}

/**
 * Valida e decodifica um token JWT.
 */
function verificarToken(token) {
  return jwt.verify(token, obterSegredoJwt());
}

module.exports = {
  gerarToken,
  verificarToken
};
