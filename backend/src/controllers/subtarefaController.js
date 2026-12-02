const tarefaModel = require('../models/tarefaModel');
const { ehObjectIdValido } = require('../utils/validadores');

function validarTituloSubtarefa(valor) {
  const titulo = typeof valor === 'string' ? valor.trim() : '';
  if (!titulo || titulo.length > 120) {
    return { erro: 'O título da subtarefa é obrigatório (máximo 120 caracteres).' };
  }
  return { titulo };
}

function mapearErroSubtarefa(erroTipo, res) {
  if (erroTipo === 'tarefa_nao_encontrada') {
    return res.status(404).json({ erro: 'Tarefa não encontrada.' });
  }
  return res.status(404).json({ erro: 'Subtarefa não encontrada.' });
}

/**
 * RF05 - Adiciona uma nova subtarefa dentro de uma tarefa existente.
 */
async function criar(req, res, next) {
  try {
    const { tarefaId } = req.params;
    if (!ehObjectIdValido(tarefaId)) {
      return res.status(400).json({ erro: 'ID da tarefa inválido.' });
    }

    const { erro, titulo } = validarTituloSubtarefa(req.body.titulo);
    if (erro) {
      return res.status(400).json({ erro });
    }

    const resultado = await tarefaModel.adicionarSubtarefa(tarefaId, req.usuario.id, { titulo });
    if (!resultado) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }

    return res.status(201).json({
      mensagem: 'Subtarefa adicionada com sucesso.',
      subtarefa: resultado.subtarefa,
      tarefa: resultado.tarefa
    });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF05 - Edita título e/ou status de conclusão de uma subtarefa.
 */
async function atualizar(req, res, next) {
  try {
    const { tarefaId, subtarefaId } = req.params;
    if (!ehObjectIdValido(tarefaId) || !ehObjectIdValido(subtarefaId)) {
      return res.status(400).json({ erro: 'ID da tarefa ou subtarefa inválido.' });
    }

    const dados = {};

    if (req.body.titulo !== undefined) {
      const { erro, titulo } = validarTituloSubtarefa(req.body.titulo);
      if (erro) {
        return res.status(400).json({ erro });
      }
      dados.titulo = titulo;
    }

    if (req.body.concluida !== undefined) {
      if (typeof req.body.concluida !== 'boolean') {
        return res.status(400).json({ erro: 'O campo concluida deve ser verdadeiro ou falso.' });
      }
      dados.concluida = req.body.concluida;
    }

    if (dados.titulo === undefined && dados.concluida === undefined) {
      return res.status(400).json({ erro: 'Informe título ou status concluida para atualizar.' });
    }

    const resultado = await tarefaModel.atualizarSubtarefa(tarefaId, subtarefaId, req.usuario.id, dados);
    if (resultado.erroTipo) {
      return mapearErroSubtarefa(resultado.erroTipo, res);
    }

    return res.status(200).json({
      mensagem: 'Subtarefa atualizada com sucesso.',
      subtarefa: resultado.subtarefa,
      tarefa: resultado.tarefa
    });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF06 - Marca uma subtarefa como concluída (true) ou pendente (false).
 */
async function atualizarStatus(req, res, next) {
  try {
    const { tarefaId, subtarefaId } = req.params;
    if (!ehObjectIdValido(tarefaId) || !ehObjectIdValido(subtarefaId)) {
      return res.status(400).json({ erro: 'ID da tarefa ou subtarefa inválido.' });
    }

    const { concluida } = req.body;
    if (typeof concluida !== 'boolean') {
      return res.status(400).json({ erro: 'Informe o campo concluida como true ou false.' });
    }

    const resultado = await tarefaModel.atualizarSubtarefa(tarefaId, subtarefaId, req.usuario.id, {
      concluida
    });
    if (resultado.erroTipo) {
      return mapearErroSubtarefa(resultado.erroTipo, res);
    }

    return res.status(200).json({
      mensagem: 'Status da subtarefa atualizado com sucesso.',
      subtarefa: resultado.subtarefa,
      tarefa: resultado.tarefa
    });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * RF05 - Remove uma subtarefa de uma tarefa.
 */
async function excluir(req, res, next) {
  try {
    const { tarefaId, subtarefaId } = req.params;
    if (!ehObjectIdValido(tarefaId) || !ehObjectIdValido(subtarefaId)) {
      return res.status(400).json({ erro: 'ID da tarefa ou subtarefa inválido.' });
    }

    const resultado = await tarefaModel.excluirSubtarefa(tarefaId, subtarefaId, req.usuario.id);
    if (resultado.erroTipo) {
      return mapearErroSubtarefa(resultado.erroTipo, res);
    }

    return res.status(200).json({
      mensagem: 'Subtarefa excluída com sucesso.',
      tarefa: resultado.tarefa
    });
  } catch (erro) {
    return next(erro);
  }
}

module.exports = {
  criar,
  atualizar,
  atualizarStatus,
  excluir
};
