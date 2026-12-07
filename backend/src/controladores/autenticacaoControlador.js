const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { SEGREDO_JWT } = require('../config/ambiente');
const { criarUsuario, buscarUsuarioPorNome } = require('../modelos/usuarioSqlModelo');

function gerarToken(usuario) {
  return jwt.sign(
    { usuarioId: usuario.id, nomeUsuario: usuario.nomeUsuario },
    SEGREDO_JWT,
    { expiresIn: '7d' }
  );
}

/**
 * POST /api/autenticacao/registrar
 * Cria uma nova conta de usuário no banco relacional (SQLite) e retorna o JWT.
 */
async function registrar(req, res, next) {
  try {
    const nomeUsuario =
      typeof req.body?.nomeUsuario === 'string' ? req.body.nomeUsuario.trim() : '';
    const senha = typeof req.body?.senha === 'string' ? req.body.senha : '';

    if (nomeUsuario.length < 3) {
      return res.status(400).json({ erro: 'O usuário deve ter pelo menos 3 caracteres.' });
    }

    if (senha.length < 4) {
      return res.status(400).json({ erro: 'A senha deve ter pelo menos 4 caracteres.' });
    }

    // [BANCO RELACIONAL - SQL] Verifica se o nome de usuário já existe na tabela `usuarios`
    const usuarioExistente = buscarUsuarioPorNome(nomeUsuario);
    if (usuarioExistente) {
      return res.status(409).json({ erro: 'Este nome de usuário já está em uso.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    // [BANCO RELACIONAL - SQL] Insere o usuário cadastrado na tabela `usuarios`
    const novoUsuario = criarUsuario(nomeUsuario, senhaHash);
    const token = gerarToken(novoUsuario);

    return res.status(201).json({
      token,
      usuario: {
        id: novoUsuario.id,
        nomeUsuario: novoUsuario.nomeUsuario,
      },
    });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * POST /api/autenticacao/entrar
 * Autentica o usuário consultando o banco relacional (SQLite) e emite o JWT.
 */
async function entrar(req, res, next) {
  try {
    const nomeUsuario =
      typeof req.body?.nomeUsuario === 'string' ? req.body.nomeUsuario.trim() : '';
    const senha = typeof req.body?.senha === 'string' ? req.body.senha : '';

    if (!nomeUsuario || !senha) {
      return res.status(400).json({ erro: 'Informe usuário e senha.' });
    }

    // [BANCO RELACIONAL - SQL] Busca o usuário e o hash da senha na tabela `usuarios`
    const usuario = buscarUsuarioPorNome(nomeUsuario);
    if (!usuario) {
      return res.status(401).json({ erro: 'Usuário ou senha inválidos.' });
    }

    const senhaConfere = await bcrypt.compare(senha, usuario.senhaHash);
    if (!senhaConfere) {
      return res.status(401).json({ erro: 'Usuário ou senha inválidos.' });
    }

    const token = gerarToken(usuario);

    return res.json({
      token,
      usuario: {
        id: usuario.id,
        nomeUsuario: usuario.nomeUsuario,
      },
    });
  } catch (erro) {
    return next(erro);
  }
}

module.exports = {
  registrar,
  entrar,
};
