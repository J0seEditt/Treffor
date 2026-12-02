const quadroModel = require('../models/quadroModel');
const tarefaModel = require('../models/tarefaModel');
const { converterIdPositivo } = require('../utils/validadores');

const COR_PADRAO = '#2563eb';
const REGEX_COR_HEX = /^#[0-9a-fA-F]{6}$/;

function normalizarCor(corInformada) {
  if (typeof corInformada !== 'string') {
    return null;
  }
  const corLimpa = corInformada.trim();
  return REGEX_COR_HEX.test(corLimpa) ? corLimpa : null;
}

function validarDadosQuadro(body, quadroAtual = null) {
  let titulo = quadroAtual ? quadroAtual.titulo : '';
  if (!quadroAtual || body.titulo !== undefined) {
    titulo = typeof body.titulo === 'string' ? body.titulo.trim() : '';
    if (!titulo || titulo.length > 100) {
      return { erro: 'O título do quadro é obrigatório (máximo 100 caracteres).' };
    }
  }

  let descricao = quadroAtual ? quadroAtual.descricao : null;
  if (!quadroAtual || body.descricao !== undefined) {
    const descricaoLimpa = typeof body.descricao === 'string' ? body.descricao.trim() : '';
    if (descricaoLimpa.length > 255) {
      return { erro: 'A descrição pode ter no máximo 255 caracteres.' };
    }
    descricao = descricaoLimpa || null;
  }

  let cor = quadroAtual ? quadroAtual.cor : COR_PADRAO;
  if (body.cor !== undefined) {
    const corValida = normalizarCor(body.cor);
    if (!corValida) {
      return { erro: 'Cor inválida. Use o formato hexadecimal (ex.: #2563eb).' };
    }
    cor = corValida;
  }

  return { dados: { titulo, descricao, cor } };
}

/**
 * RF03 - Lista todos os quadros do usuário logado.
 */
async function listar(req, res, next) {
  try {
    const quadros = await quadroModel.listarPorUsuario(req.usuario.id);
    return res.status(200).json({ quadros });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF03 - Exibe os detalhes de um quadro específico do usuário logado.
 */
async function buscarPorId(req, res, next) {
  try {
    const quadroId = converterIdPositivo(req.params.id);
    if (!quadroId) {
      return res.status(400).json({ erro: 'ID do quadro inválido.' });
    }

    const quadro = await quadroModel.buscarPorIdEUsuario(quadroId, req.usuario.id);
    if (!quadro) {
      return res.status(404).json({ erro: 'Quadro não encontrado.' });
    }

    return res.status(200).json({ quadro });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF03 - Cria um novo quadro pessoal.
 */
async function criar(req, res, next) {
  try {
    const { erro, dados } = validarDadosQuadro(req.body);
    if (erro) {
      return res.status(400).json({ erro });
    }

    const quadro = await quadroModel.criarQuadro({
      ...dados,
      usuarioId: req.usuario.id
    });

    return res.status(201).json({
      mensagem: 'Quadro criado com sucesso.',
      quadro
    });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF03 - Edita título, descrição ou cor de um quadro do usuário.
 */
async function atualizar(req, res, next) {
  try {
    const quadroId = converterIdPositivo(req.params.id);
    if (!quadroId) {
      return res.status(400).json({ erro: 'ID do quadro inválido.' });
    }

    const quadroExistente = await quadroModel.buscarPorIdEUsuario(quadroId, req.usuario.id);
    if (!quadroExistente) {
      return res.status(404).json({ erro: 'Quadro não encontrado.' });
    }

    const { erro, dados } = validarDadosQuadro(req.body, quadroExistente);
    if (erro) {
      return res.status(400).json({ erro });
    }

    const quadroAtualizado = await quadroModel.atualizarQuadro(quadroId, req.usuario.id, dados);

    return res.status(200).json({
      mensagem: 'Quadro atualizado com sucesso.',
      quadro: quadroAtualizado
    });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF03 - Exclui um quadro do usuário no MySQL e remove suas tarefas no MongoDB.
 */
async function excluir(req, res, next) {
  try {
    const quadroId = converterIdPositivo(req.params.id);
    if (!quadroId) {
      return res.status(400).json({ erro: 'ID do quadro inválido.' });
    }

    const removido = await quadroModel.excluirQuadro(quadroId, req.usuario.id);
    if (!removido) {
      return res.status(404).json({ erro: 'Quadro não encontrado.' });
    }

    await tarefaModel.excluirPorQuadro(quadroId, req.usuario.id);

    return res.status(200).json({
      mensagem: 'Quadro excluído com sucesso.'
    });
  } catch (erro) {
    return next(erro);
  }
}

module.exports = {
  listar,
  buscarPorId,
  criar,
  atualizar,
  excluir
};
