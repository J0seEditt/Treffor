const mongoose = require('mongoose');

const PRIORIDADES_VALIDAS = ['baixa', 'media', 'alta'];
const STATUS_VALIDOS = ['pendente', 'concluida'];

const subtarefaSchema = new mongoose.Schema(
  {
    titulo: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    concluida: {
      type: Boolean,
      default: false
    }
  },
  { _id: true }
);

const tarefaSchema = new mongoose.Schema(
  {
    titulo: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120
    },
    descricao: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000
    },
    data_prevista: {
      type: Date,
      default: null
    },
    prioridade: {
      type: String,
      enum: PRIORIDADES_VALIDAS,
      default: 'media'
    },
    status: {
      type: String,
      enum: STATUS_VALIDOS,
      default: 'pendente'
    },
    quadro_id: {
      type: Number,
      required: true
    },
    usuario_id: {
      type: Number,
      required: true
    },
    subtarefas: {
      type: [subtarefaSchema],
      default: []
    }
  },
  {
    collection: 'tarefas',
    timestamps: {
      createdAt: 'criado_em',
      updatedAt: 'atualizado_em'
    }
  }
);

// Índice composto para acelerar a busca de tarefas por usuário e quadro
tarefaSchema.index({ usuario_id: 1, quadro_id: 1 });

const Tarefa = mongoose.model('Tarefa', tarefaSchema);

async function listarPorQuadro(quadroId, usuarioId) {
  return Tarefa.find({ quadro_id: quadroId, usuario_id: usuarioId }).sort({ criado_em: -1 });
}

async function buscarPorIdEUsuario(id, usuarioId) {
  return Tarefa.findOne({ _id: id, usuario_id: usuarioId });
}

async function criarTarefa(dados) {
  return Tarefa.create(dados);
}

async function atualizarTarefa(id, usuarioId, dados) {
  return Tarefa.findOneAndUpdate(
    { _id: id, usuario_id: usuarioId },
    { $set: dados },
    { new: true, runValidators: true }
  );
}

async function excluirTarefa(id, usuarioId) {
  const resultado = await Tarefa.findOneAndDelete({ _id: id, usuario_id: usuarioId });
  return Boolean(resultado);
}

async function excluirPorQuadro(quadroId, usuarioId) {
  await Tarefa.deleteMany({ quadro_id: quadroId, usuario_id: usuarioId });
}

async function adicionarSubtarefa(tarefaId, usuarioId, { titulo }) {
  const tarefa = await buscarPorIdEUsuario(tarefaId, usuarioId);
  if (!tarefa) {
    return null;
  }

  tarefa.subtarefas.push({ titulo, concluida: false });
  await tarefa.save();

  const subtarefa = tarefa.subtarefas[tarefa.subtarefas.length - 1];
  return { tarefa, subtarefa };
}

async function atualizarSubtarefa(tarefaId, subtarefaId, usuarioId, dados) {
  const tarefa = await buscarPorIdEUsuario(tarefaId, usuarioId);
  if (!tarefa) {
    return { erroTipo: 'tarefa_nao_encontrada' };
  }

  const subtarefa = tarefa.subtarefas.id(subtarefaId);
  if (!subtarefa) {
    return { erroTipo: 'subtarefa_nao_encontrada' };
  }

  if (dados.titulo !== undefined) {
    subtarefa.titulo = dados.titulo;
  }
  if (dados.concluida !== undefined) {
    subtarefa.concluida = dados.concluida;
  }

  await tarefa.save();
  return { tarefa, subtarefa };
}

async function excluirSubtarefa(tarefaId, subtarefaId, usuarioId) {
  const tarefa = await buscarPorIdEUsuario(tarefaId, usuarioId);
  if (!tarefa) {
    return { erroTipo: 'tarefa_nao_encontrada' };
  }

  const subtarefa = tarefa.subtarefas.id(subtarefaId);
  if (!subtarefa) {
    return { erroTipo: 'subtarefa_nao_encontrada' };
  }

  subtarefa.deleteOne();
  await tarefa.save();
  return { tarefa };
}

module.exports = {
  Tarefa,
  PRIORIDADES_VALIDAS,
  STATUS_VALIDOS,
  listarPorQuadro,
  buscarPorIdEUsuario,
  criarTarefa,
  atualizarTarefa,
  excluirTarefa,
  excluirPorQuadro,
  adicionarSubtarefa,
  atualizarSubtarefa,
  excluirSubtarefa
};
