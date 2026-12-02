const bcrypt = require('bcryptjs');
const usuarioModel = require('../models/usuarioModel');
const { gerarToken } = require('../utils/tokenJwt');

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * RF01 - Cadastra um novo usuário no MySQL com senha criptografada.
 */
async function cadastrar(req, res, next) {
  try {
    const nome = typeof req.body.nome === 'string' ? req.body.nome.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const senha = typeof req.body.senha === 'string' ? req.body.senha : '';

    if (nome.length < 2) {
      return res.status(400).json({ erro: 'Informe um nome com pelo menos 2 caracteres.' });
    }

    if (!REGEX_EMAIL.test(email)) {
      return res.status(400).json({ erro: 'Informe um e-mail válido.' });
    }

    if (senha.length < 6) {
      return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres.' });
    }

    const usuarioExistente = await usuarioModel.buscarPorEmail(email);
    if (usuarioExistente) {
      return res.status(409).json({ erro: 'Este e-mail já está cadastrado.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const novoUsuario = await usuarioModel.criarUsuario({ nome, email, senhaHash });
    const token = gerarToken(novoUsuario);

    return res.status(201).json({
      mensagem: 'Usuário cadastrado com sucesso.',
      usuario: novoUsuario,
      token
    });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF02 - Autentica um usuário existente e retorna o token JWT.
 */
async function login(req, res, next) {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const senha = typeof req.body.senha === 'string' ? req.body.senha : '';

    if (!email || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha.' });
    }

    const usuarioEncontrado = await usuarioModel.buscarPorEmail(email);
    if (!usuarioEncontrado) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    const senhaConfere = await bcrypt.compare(senha, usuarioEncontrado.senha_hash);
    if (!senhaConfere) {
      return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    }

    const usuarioPublico = {
      id: usuarioEncontrado.id,
      nome: usuarioEncontrado.nome,
      email: usuarioEncontrado.email
    };

    const token = gerarToken(usuarioPublico);

    return res.status(200).json({
      mensagem: 'Login realizado com sucesso.',
      usuario: usuarioPublico,
      token
    });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF02 - Confirma o logout (com JWT stateless, o frontend também descarta o token).
 */
function logout(req, res) {
  return res.status(200).json({
    mensagem: 'Logout realizado com sucesso.'
  });
}

/**
 * Retorna os dados atualizados do usuário autenticado.
 */
async function perfil(req, res, next) {
  try {
    const usuario = await usuarioModel.buscarPorId(req.usuario.id);
    if (!usuario) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }

    return res.status(200).json({ usuario });
  } catch (erro) {
    return next(erro);
  }
}

module.exports = {
  cadastrar,
  login,
  logout,
  perfil
};
