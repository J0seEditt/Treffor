const { verificarToken } = require('../utils/tokenJwt');

/**
 * Middleware que protege rotas privadas validando o token JWT no cabeçalho Authorization.
 */
function exigirAutenticacao(req, res, next) {
  const cabecalhoAutorizacao = req.headers.authorization;

  if (!cabecalhoAutorizacao || !cabecalhoAutorizacao.startsWith('Bearer ')) {
    return res.status(401).json({
      erro: 'Acesso negado. Token de autenticação não informado.'
    });
  }

  const token = cabecalhoAutorizacao.split(' ')[1];

  try {
    const dadosUsuario = verificarToken(token);
    req.usuario = {
      id: dadosUsuario.id,
      nome: dadosUsuario.nome,
      email: dadosUsuario.email
    };
    return next();
  } catch (erro) {
    return res.status(401).json({
      erro: 'Sessão inválida ou expirada. Faça login novamente.'
    });
  }
}

module.exports = {
  exigirAutenticacao
};
