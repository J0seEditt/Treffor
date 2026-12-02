const quadroModel = require('../models/quadroModel');
const tarefaModel = require('../models/tarefaModel');
const { converterIdPositivo, ehObjectIdValido } = require('../utils/validadores');

const REGEX_DATA_ISO_CURTA = /^\d{4}-\d{2}-\d{2}$/;

function converterDataPrevista(valor) {
  if (valor === null || valor === undefined || valor === '') {
    return { valida: true, data: null };
  }

  if (typeof valor !== 'string') {
    return { valida: false, data: null };
  }

  const texto = valor.trim();
  if (!texto) {
    return { valida: true, data: null };
  }

  // Usar meio-dia UTC em datas YYYY-MM-DD evita deslocamento de 1 dia por fuso horário
  const data = REGEX_DATA_ISO_CURTA.test(texto)
    ? new Date(`${texto}T12:00:00.000Z`)
    : new Date(texto);

  if (Number.isNaN(data.getTime())) {
    return { valida: false, data: null };
  }

  return { valida: true, data };
}

function validarDadosTarefa(body, tarefaAtual = null) {
  let titulo = tarefaAtual ? tarefaAtual.titulo : '';
  if (!tarefaAtual || body.titulo !== undefined) {
    titulo = typeof body.titulo === 'string' ? body.titulo.trim() : '';
    if (!titulo || titulo.length > 120) {
      return { erro: 'O título da tarefa é obrigatório (máximo 120 caracteres).' };
    }
  }

  let descricao = tarefaAtual ? tarefaAtual.descricao : '';
  if (!tarefaAtual || body.descricao !== undefined) {
    const descricaoLimpa = typeof body.descricao === 'string' ? body.descricao.trim() : '';
    if (descricaoLimpa.length > 1000) {
      return { erro: 'A descrição pode ter no máximo 1000 caracteres.' };
    }
    descricao = descricaoLimpa;
  }

  let dataPrevista = tarefaAtual ? tarefaAtual.data_prevista : null;
  if (!tarefaAtual || body.data_prevista !== undefined) {
    const resultadoData = converterDataPrevista(body.data_prevista);
    if (!resultadoData.valida) {
      return { erro: 'Data prevista inválida. Use o formato AAAA-MM-DD.' };
    }
    dataPrevista = resultadoData.data;
  }

  let prioridade = tarefaAtual ? tarefaAtual.prioridade : 'media';
  if (body.prioridade !== undefined) {
    if (!tarefaModel.PRIORIDADES_VALIDAS.includes(body.prioridade)) {
      return { erro: 'Prioridade inválida. Use: baixa, media ou alta.' };
    }
    prioridade = body.prioridade;
  }

  let status = tarefaAtual ? tarefaAtual.status : 'pendente';
  if (body.status !== undefined) {
    if (!tarefaModel.STATUS_VALIDOS.includes(body.status)) {
      return { erro: 'Status inválido. Use: pendente ou concluida.' };
    }
    status = body.status;
  }

  return {
    dados: {
      titulo,
      descricao,
      data_prevista: dataPrevista,
      prioridade,
      status
    }
  };
}

/**
 * RF04 - Lista todas as tarefas de um quadro específico do usuário autenticado.
 */
async function listarPorQuadro(req, res, next) {
  try {
    const quadroId = converterIdPositivo(req.params.quadroId);
    if (!quadroId) {
      return res.status(400).json({ erro: 'ID do quadro inválido.' });
    }

    const quadro = await quadroModel.buscarPorIdEUsuario(quadroId, req.usuario.id);
    if (!quadro) {
      return res.status(404).json({ erro: 'Quadro não encontrado.' });
    }

    const tarefas = await tarefaModel.listarPorQuadro(quadroId, req.usuario.id);
    return res.status(200).json({ tarefas });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF04 - Busca uma tarefa específica pelo ID do MongoDB.
 */
async function buscarPorId(req, res, next) {
  try {
    if (!ehObjectIdValido(req.params.id)) {
      return res.status(400).json({ erro: 'ID da tarefa inválido.' });
    }

    const tarefa = await tarefaModel.buscarPorIdEUsuario(req.params.id, req.usuario.id);
    if (!tarefa) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }

    return res.status(200).json({ tarefa });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF04 - Cria uma nova tarefa vinculada a um quadro do usuário no MongoDB.
 */
async function criar(req, res, next) {
  try {
    const quadroId = converterIdPositivo(req.params.quadroId);
    if (!quadroId) {
      return res.status(400).json({ erro: 'ID do quadro inválido.' });
    }

    // Confirma no MySQL que o quadro existe e pertence ao usuário
    const quadro = await quadroModel.buscarPorIdEUsuario(quadroId, req.usuario.id);
    if (!quadro) {
      return res.status(404).json({ erro: 'Quadro não encontrado.' });
    }

    const { erro, dados } = validarDadosTarefa(req.body);
    if (erro) {
      return res.status(400).json({ erro });
    }

    const tarefa = await tarefaModel.criarTarefa({
      ...dados,
      quadro_id: quadroId,
      usuario_id: req.usuario.id
    });

    return res.status(201).json({
      mensagem: 'Tarefa criada com sucesso.',
      tarefa
    });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF04 - Atualiza os dados de uma tarefa do usuário.
 */
async function atualizar(req, res, next) {
  try {
    if (!ehObjectIdValido(req.params.id)) {
      return res.status(400).json({ erro: 'ID da tarefa inválido.' });
    }

    const tarefaExistente = await tarefaModel.buscarPorIdEUsuario(req.params.id, req.usuario.id);
    if (!tarefaExistente) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }

    const { erro, dados } = validarDadosTarefa(req.body, tarefaExistente);
    if (erro) {
      return res.status(400).json({ erro });
    }

    let quadroId = tarefaExistente.quadro_id;
    if (req.body.quadro_id !== undefined) {
      const novoQuadroId = converterIdPositivo(req.body.quadro_id);
      if (!novoQuadroId) {
        return res.status(400).json({ erro: 'ID do quadro inválido.' });
      }
      const quadroDestino = await quadroModel.buscarPorIdEUsuario(novoQuadroId, req.usuario.id);
      if (!quadroDestino) {
        return res.status(404).json({ erro: 'Quadro de destino não encontrado.' });
      }
      quadroId = novoQuadroId;
    }

    const tarefaAtualizada = await tarefaModel.atualizarTarefa(req.params.id, req.usuario.id, {
      ...dados,
      quadro_id: quadroId
    });

    return res.status(200).json({
      mensagem: 'Tarefa atualizada com sucesso.',
      tarefa: tarefaAtualizada
    });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF06 - Atualiza rapidamente o status da tarefa ('pendente' ou 'concluida').
 */
async function atualizarStatus(req, res, next) {
  try {
    if (!ehObjectIdValido(req.params.id)) {
      return res.status(400).json({ erro: 'ID da tarefa inválido.' });
    }

    const { status } = req.body;
    if (!tarefaModel.STATUS_VALIDOS.includes(status)) {
      return res.status(400).json({ erro: 'Status inválido. Use: pendente ou concluida.' });
    }

    const tarefaAtualizada = await tarefaModel.atualizarTarefa(req.params.id, req.usuario.id, {
      status
    });

    if (!tarefaAtualizada) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }

    return res.status(200).json({
      mensagem: 'Status da tarefa atualizado com sucesso.',
      tarefa: tarefaAtualizada
    });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF04 - Exclui uma tarefa do usuário.
 */
async function excluir(req, res, next) {
  try {
    if (!ehObjectIdValido(req.params.id)) {
      return res.status(400).json({ erro: 'ID da tarefa inválido.' });
    }

    const removida = await tarefaModel.excluirTarefa(req.params.id, req.usuario.id);
    if (!removida) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }

    return res.status(200).json({
      mensagem: 'Tarefa excluída com sucesso.'
    });
  } catch (erro) {
    return next(erro);
  }
}

module.exports = {
  listarPorQuadro,
  buscarPorId,
  criar,
  atualizar,
  atualizarStatus,
  excluir
};
