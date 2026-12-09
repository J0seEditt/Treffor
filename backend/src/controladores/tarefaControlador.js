const tarefaSqlModelo = require('../modelos/tarefaSqlModelo');
const {
  DetalhesTarefa,
  adicionarSubtarefaNaArvore,
  alternarSubtarefaNaArvore,
  excluirSubtarefaDaArvore,
} = require('../modelos/detalhesTarefaMongoModelo');


function mesclarTarefaComDetalhes(tarefaSql, documentoMongo) {
  return {
    id: tarefaSql.id,
    titulo: tarefaSql.titulo,
    prioridade: tarefaSql.prioridade,
    concluida: tarefaSql.concluida,
    usuarioId: tarefaSql.usuarioId,
    criadoEm: tarefaSql.criadoEm,
    observacoes: documentoMongo?.observacoes || '',
    subtarefas: Array.isArray(documentoMongo?.subtarefas)
      ? documentoMongo.subtarefas
      : [],
  };
}
async function obterOuCriarDetalhesMongo(tarefaSqlId, usuarioId) {
  let detalhes = await DetalhesTarefa.findOne({ tarefaSqlId, usuarioId });

  if (!detalhes) {
    detalhes = await DetalhesTarefa.create({
      tarefaSqlId,
      usuarioId,
      observacoes: '',
      subtarefas: [],
    });
  }

  return detalhes;
}


async function listarTarefas(req, res, next) {
  try {
    const { prioridade, status } = req.query;


    const tarefasSql = tarefaSqlModelo.listarTarefasPorUsuario(req.usuario.id, {
      prioridade,
      status,
    });

    if (tarefasSql.length === 0) {
      return res.json({ tarefas: [] });
    }

    const idsTarefas = tarefasSql.map((tarefa) => tarefa.id);
    const documentosMongo = await DetalhesTarefa.find({
      tarefaSqlId: { $in: idsTarefas },
      usuarioId: req.usuario.id,
    }).lean();

    const detalhesPorTarefaId = new Map(
      documentosMongo.map((doc) => [doc.tarefaSqlId, doc])
    );

    const tarefas = tarefasSql.map((tarefaSql) =>
      mesclarTarefaComDetalhes(tarefaSql, detalhesPorTarefaId.get(tarefaSql.id))
    );

    return res.json({ tarefas });
  } catch (erro) {
    return next(erro);
  }
}

async function criarTarefa(req, res, next) {
  let tarefaSqlCriada = null;

  try {
    const titulo = typeof req.body?.titulo === 'string' ? req.body.titulo.trim() : '';
    const prioridade = req.body?.prioridade || 'Média';
    const observacoes =
      typeof req.body?.observacoes === 'string' ? req.body.observacoes.trim() : '';

    if (!titulo) {
      return res.status(400).json({ erro: 'O título da tarefa é obrigatório.' });
    }

    if (!tarefaSqlModelo.PRIORIDADES_VALIDAS.includes(prioridade)) {
      return res
        .status(400)
        .json({ erro: 'Prioridade inválida. Use Baixa, Média ou Alta.' });
    }

    tarefaSqlCriada = tarefaSqlModelo.criarTarefa({
      titulo,
      prioridade,
      usuarioId: req.usuario.id,
    });

    const detalhesMongo = await DetalhesTarefa.create({
      tarefaSqlId: tarefaSqlCriada.id,
      usuarioId: req.usuario.id,
      observacoes,
      subtarefas: [],
    });

    return res.status(201).json({
      tarefa: mesclarTarefaComDetalhes(tarefaSqlCriada, detalhesMongo),
    });
  } catch (erro) {
    if (tarefaSqlCriada) {
      try {
        tarefaSqlModelo.excluirTarefa(tarefaSqlCriada.id, req.usuario.id);
      } catch (_) {
        // Ignora erro secundário ao desfazer
      }
    }
    return next(erro);
  }
}
async function atualizarTarefa(req, res, next) {
  try {
    const tarefaId = Number(req.params.id);
    if (!Number.isInteger(tarefaId) || tarefaId <= 0) {
      return res.status(400).json({ erro: 'ID de tarefa inválido.' });
    }

    const { concluida, titulo, prioridade } = req.body || {};

    if (
      prioridade !== undefined &&
      !tarefaSqlModelo.PRIORIDADES_VALIDAS.includes(prioridade)
    ) {
      return res
        .status(400)
        .json({ erro: 'Prioridade inválida. Use Baixa, Média ou Alta.' });
    }

    const tarefaSqlAtualizada = tarefaSqlModelo.atualizarTarefa(
      tarefaId,
      req.usuario.id,
      {
        concluida,
        titulo,
        prioridade,
      }
    );

    if (!tarefaSqlAtualizada) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }

    const detalhesMongo = await DetalhesTarefa.findOne({
      tarefaSqlId: tarefaId,
      usuarioId: req.usuario.id,
    }).lean();

    return res.json({
      tarefa: mesclarTarefaComDetalhes(tarefaSqlAtualizada, detalhesMongo),
    });
  } catch (erro) {
    return next(erro);
  }
}

async function excluirTarefa(req, res, next) {
  try {
    const tarefaId = Number(req.params.id);
    if (!Number.isInteger(tarefaId) || tarefaId <= 0) {
      return res.status(400).json({ erro: 'ID de tarefa inválido.' });
    }

    const excluidaDoSql = tarefaSqlModelo.excluirTarefa(tarefaId, req.usuario.id);
    if (!excluidaDoSql) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }

    await DetalhesTarefa.deleteOne({
      tarefaSqlId: tarefaId,
      usuarioId: req.usuario.id,
    });

    return res.json({ mensagem: 'Tarefa excluída com sucesso.' });
  } catch (erro) {
    return next(erro);
  }
}

async function atualizarDetalhesTarefa(req, res, next) {
  try {
    const tarefaId = Number(req.params.id);
    if (!Number.isInteger(tarefaId) || tarefaId <= 0) {
      return res.status(400).json({ erro: 'ID de tarefa inválido.' });
    }

    const tarefaSql = tarefaSqlModelo.buscarTarefaPorIdEUsuario(tarefaId, req.usuario.id);
    if (!tarefaSql) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }

    const observacoes =
      typeof req.body?.observacoes === 'string' ? req.body.observacoes.trim() : '';
    const detalhesMongo = await DetalhesTarefa.findOneAndUpdate(
      { tarefaSqlId: tarefaId, usuarioId: req.usuario.id },
      { $set: { observacoes } },
      { new: true, upsert: true }
    );

    return res.json({
      tarefa: mesclarTarefaComDetalhes(tarefaSql, detalhesMongo),
    });
  } catch (erro) {
    return next(erro);
  }
}

async function adicionarSubtarefa(req, res, next) {
  try {
    const tarefaId = Number(req.params.id);
    if (!Number.isInteger(tarefaId) || tarefaId <= 0) {
      return res.status(400).json({ erro: 'ID de tarefa inválido.' });
    }

    const titulo = typeof req.body?.titulo === 'string' ? req.body.titulo.trim() : '';
    const subtarefaPaiId =
      typeof req.body?.subtarefaPaiId === 'string'
        ? req.body.subtarefaPaiId.trim()
        : null;

    if (!titulo) {
      return res.status(400).json({ erro: 'O título da subtarefa é obrigatório.' });
    }
    const tarefaSql = tarefaSqlModelo.buscarTarefaPorIdEUsuario(tarefaId, req.usuario.id);
    if (!tarefaSql) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }
    const detalhesMongo = await obterOuCriarDetalhesMongo(tarefaId, req.usuario.id);
    const { adicionada } = adicionarSubtarefaNaArvore(
      detalhesMongo.subtarefas,
      subtarefaPaiId,
      titulo
    );

    if (!adicionada) {
      return res.status(404).json({ erro: 'Subtarefa pai não encontrada.' });
    }

    detalhesMongo.markModified('subtarefas');
    await detalhesMongo.save();

    return res.status(201).json({
      tarefa: mesclarTarefaComDetalhes(tarefaSql, detalhesMongo),
    });
  } catch (erro) {
    return next(erro);
  }
}

async function alternarSubtarefa(req, res, next) {
  try {
    const tarefaId = Number(req.params.id);
    const { subtarefaId } = req.params;

    if (!Number.isInteger(tarefaId) || tarefaId <= 0) {
      return res.status(400).json({ erro: 'ID de tarefa inválido.' });
    }

    const tarefaSql = tarefaSqlModelo.buscarTarefaPorIdEUsuario(tarefaId, req.usuario.id);
    if (!tarefaSql) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }


    const detalhesMongo = await DetalhesTarefa.findOne({
      tarefaSqlId: tarefaId,
      usuarioId: req.usuario.id,
    });
    if (!detalhesMongo) {
      return res.status(404).json({ erro: 'Subtarefa não encontrada.' });
    }

    const atualizada = alternarSubtarefaNaArvore(
      detalhesMongo.subtarefas,
      subtarefaId,
      req.body?.concluida
    );

    if (!atualizada) {
      return res.status(404).json({ erro: 'Subtarefa não encontrada.' });
    }

    detalhesMongo.markModified('subtarefas');
    await detalhesMongo.save();

    return res.json({
      tarefa: mesclarTarefaComDetalhes(tarefaSql, detalhesMongo),
    });
  } catch (erro) {
    return next(erro);
  }
}

async function excluirSubtarefa(req, res, next) {
  try {
    const tarefaId = Number(req.params.id);
    const { subtarefaId } = req.params;

    if (!Number.isInteger(tarefaId) || tarefaId <= 0) {
      return res.status(400).json({ erro: 'ID de tarefa inválido.' });
    }

    // [BANCO RELACIONAL - SQL] Valida propriedade da tarefa no banco relacional
    const tarefaSql = tarefaSqlModelo.buscarTarefaPorIdEUsuario(tarefaId, req.usuario.id);
    if (!tarefaSql) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }
    const detalhesMongo = await DetalhesTarefa.findOne({
      tarefaSqlId: tarefaId,
      usuarioId: req.usuario.id,
    });
    if (!detalhesMongo) {
      return res.status(404).json({ erro: 'Subtarefa não encontrada.' });
    }

    const removida = excluirSubtarefaDaArvore(detalhesMongo.subtarefas, subtarefaId);
    if (!removida) {
      return res.status(404).json({ erro: 'Subtarefa não encontrada.' });
    }

    detalhesMongo.markModified('subtarefas');
    await detalhesMongo.save();

    return res.json({
      tarefa: mesclarTarefaComDetalhes(tarefaSql, detalhesMongo),
    });
  } catch (erro) {
    return next(erro);
  }
}

module.exports = {
  listarTarefas,
  criarTarefa,
  atualizarTarefa,
  excluirTarefa,
  atualizarDetalhesTarefa,
  adicionarSubtarefa,
  alternarSubtarefa,
  excluirSubtarefa,
};
