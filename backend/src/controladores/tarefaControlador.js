const tarefaSqlModelo = require('../modelos/tarefaSqlModelo');
const {
  DetalhesTarefa,
  adicionarSubtarefaNaArvore,
  alternarSubtarefaNaArvore,
  excluirSubtarefaDaArvore,
} = require('../modelos/detalhesTarefaMongoModelo');

/**
 * Combina os metadados estruturados do SQLite com os dados flexíveis do MongoDB
 * em um único objeto de tarefa para o frontend.
 */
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

/**
 * Busca (ou cria sob demanda) o documento no MongoDB vinculado ao ID da tarefa no SQLite.
 */
async function obterOuCriarDetalhesMongo(tarefaSqlId, usuarioId) {
  // [BANCO NÃO RELACIONAL - MONGODB] Consulta documento vinculado por tarefaSqlId
  let detalhes = await DetalhesTarefa.findOne({ tarefaSqlId, usuarioId });

  if (!detalhes) {
    // [BANCO NÃO RELACIONAL - MONGODB] Cria documento vazio caso ainda não exista
    detalhes = await DetalhesTarefa.create({
      tarefaSqlId,
      usuarioId,
      observacoes: '',
      subtarefas: [],
    });
  }

  return detalhes;
}

/**
 * GET /api/tarefas
 * Fluxo híbrido de leitura:
 * 1. Consulta tarefas filtradas no banco relacional (SQLite).
 * 2. Consulta todos os documentos de subtarefas/detalhes correspondentes no MongoDB em lote.
 * 3. Mescla os resultados pelo campo `id` (SQL) === `tarefaSqlId` (MongoDB).
 */
async function listarTarefas(req, res, next) {
  try {
    const { prioridade, status } = req.query;

    // [BANCO RELACIONAL - SQL] Busca tarefas principais do usuário com filtros de prioridade/status
    const tarefasSql = tarefaSqlModelo.listarTarefasPorUsuario(req.usuario.id, {
      prioridade,
      status,
    });

    if (tarefasSql.length === 0) {
      return res.json({ tarefas: [] });
    }

    const idsTarefas = tarefasSql.map((tarefa) => tarefa.id);

    // [BANCO NÃO RELACIONAL - MONGODB] Busca os detalhes e árvores de subtarefas pelos IDs do SQL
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

/**
 * POST /api/tarefas
 * Fluxo híbrido de criação:
 * 1. Salva título, prioridade, status inicial e usuario_id no banco relacional (SQLite).
 * 2. Usa o ID gerado pelo SQLite para criar o documento flexível no MongoDB (observações + árvore de subtarefas).
 */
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

    // [BANCO RELACIONAL - SQL] Salva metadados principais da tarefa na tabela `tarefas`
    tarefaSqlCriada = tarefaSqlModelo.criarTarefa({
      titulo,
      prioridade,
      usuarioId: req.usuario.id,
    });

    // [BANCO NÃO RELACIONAL - MONGODB] Salva detalhes flexíveis e árvore inicial de subtarefas
    // vinculando ao registro relacional através de `tarefaSqlId`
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
    // Compensação simples: se falhar ao gravar no MongoDB após gravar no SQL, desfaz no SQL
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

/**
 * PATCH /api/tarefas/:id
 * Atualiza status de conclusão (ou título/prioridade) da tarefa principal no SQLite.
 */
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

    // [BANCO RELACIONAL - SQL] Atualiza os dados estruturados da tarefa principal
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

    // [BANCO NÃO RELACIONAL - MONGODB] Consulta detalhes/subtarefas para retornar o objeto completo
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

/**
 * DELETE /api/tarefas/:id
 * Fluxo híbrido de exclusão: remove a tarefa principal no SQLite E seu documento no MongoDB.
 */
async function excluirTarefa(req, res, next) {
  try {
    const tarefaId = Number(req.params.id);
    if (!Number.isInteger(tarefaId) || tarefaId <= 0) {
      return res.status(400).json({ erro: 'ID de tarefa inválido.' });
    }

    // [BANCO RELACIONAL - SQL] Exclui a tarefa da tabela `tarefas` validando o proprietário
    const excluidaDoSql = tarefaSqlModelo.excluirTarefa(tarefaId, req.usuario.id);
    if (!excluidaDoSql) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }

    // [BANCO NÃO RELACIONAL - MONGODB] Exclui também a árvore de subtarefas e observações vinculadas
    await DetalhesTarefa.deleteOne({
      tarefaSqlId: tarefaId,
      usuarioId: req.usuario.id,
    });

    return res.json({ mensagem: 'Tarefa excluída com sucesso.' });
  } catch (erro) {
    return next(erro);
  }
}

/**
 * PATCH /api/tarefas/:id/detalhes
 * Atualiza as observações/detalhes flexíveis armazenados exclusivamente no MongoDB.
 */
async function atualizarDetalhesTarefa(req, res, next) {
  try {
    const tarefaId = Number(req.params.id);
    if (!Number.isInteger(tarefaId) || tarefaId <= 0) {
      return res.status(400).json({ erro: 'ID de tarefa inválido.' });
    }

    // [BANCO RELACIONAL - SQL] Valida se a tarefa existe e pertence ao usuário autenticado
    const tarefaSql = tarefaSqlModelo.buscarTarefaPorIdEUsuario(tarefaId, req.usuario.id);
    if (!tarefaSql) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }

    const observacoes =
      typeof req.body?.observacoes === 'string' ? req.body.observacoes.trim() : '';

    // [BANCO NÃO RELACIONAL - MONGODB] Atualiza o campo flexível `observacoes` no documento da tarefa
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

/**
 * POST /api/tarefas/:id/subtarefas
 * Adiciona uma nova subtarefa na árvore do MongoDB (na raiz ou dentro de outra subtarefa).
 */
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

    // [BANCO RELACIONAL - SQL] Confirma existência e propriedade da tarefa principal no SQL
    const tarefaSql = tarefaSqlModelo.buscarTarefaPorIdEUsuario(tarefaId, req.usuario.id);
    if (!tarefaSql) {
      return res.status(404).json({ erro: 'Tarefa não encontrada.' });
    }

    // [BANCO NÃO RELACIONAL - MONGODB] Carrega documento de subtarefas e insere nó na árvore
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

/**
 * PATCH /api/tarefas/:id/subtarefas/:subtarefaId
 * Marca ou desmarca uma subtarefa em qualquer nível da árvore armazenada no MongoDB.
 */
async function alternarSubtarefa(req, res, next) {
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

    // [BANCO NÃO RELACIONAL - MONGODB] Localiza e altera o nó na árvore recursiva de subtarefas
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

/**
 * DELETE /api/tarefas/:id/subtarefas/:subtarefaId
 * Remove uma subtarefa (e suas filhas) da árvore no MongoDB.
 */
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

    // [BANCO NÃO RELACIONAL - MONGODB] Remove o nó recursivamente na árvore de subtarefas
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
