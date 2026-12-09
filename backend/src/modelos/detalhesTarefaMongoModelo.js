const mongoose = require('mongoose');

const esquemaDetalhesTarefa = new mongoose.Schema(
  {
    tarefaSqlId: {
      type: Number,
      required: true,
      unique: true,
      index: true,
    },
    usuarioId: {
      type: Number,
      required: true,
      index: true,
    },
    observacoes: {
      type: String,
      default: '',
      trim: true,
    },
    subtarefas: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
  },
  {
    collection: 'detalhes_tarefas',
    timestamps: true,
  }
);

const DetalhesTarefa = mongoose.model('DetalhesTarefa', esquemaDetalhesTarefa);

function criarNoSubtarefa(titulo) {
  return {
    id: new mongoose.Types.ObjectId().toString(),
    titulo: titulo.trim(),
    concluida: false,
    subtarefas: [],
  };
}

function adicionarSubtarefaNaArvore(arvore, subtarefaPaiId, titulo) {
  const novoNo = criarNoSubtarefa(titulo);

  if (!subtarefaPaiId) {
    arvore.push(novoNo);
    return { adicionada: true, no: novoNo };
  }

  for (const no of arvore) {
    if (no.id === subtarefaPaiId) {
      if (!Array.isArray(no.subtarefas)) {
        no.subtarefas = [];
      }
      no.subtarefas.push(novoNo);
      return { adicionada: true, no: novoNo };
    }

    if (Array.isArray(no.subtarefas) && no.subtarefas.length > 0) {
      const resultado = adicionarSubtarefaNaArvore(no.subtarefas, subtarefaPaiId, titulo);
      if (resultado.adicionada) {
        return resultado;
      }
    }
  }

  return { adicionada: false, no: null };
}

function alternarSubtarefaNaArvore(arvore, subtarefaId, concluida) {
  for (const no of arvore) {
    if (no.id === subtarefaId) {
      no.concluida = typeof concluida === 'boolean' ? concluida : !no.concluida;
      return true;
    }

    if (Array.isArray(no.subtarefas) && no.subtarefas.length > 0) {
      if (alternarSubtarefaNaArvore(no.subtarefas, subtarefaId, concluida)) {
        return true;
      }
    }
  }

  return false;
}


function excluirSubtarefaDaArvore(arvore, subtarefaId) {
  for (let i = 0; i < arvore.length; i += 1) {
    if (arvore[i].id === subtarefaId) {
      arvore.splice(i, 1);
      return true;
    }

    if (Array.isArray(arvore[i].subtarefas) && arvore[i].subtarefas.length > 0) {
      if (excluirSubtarefaDaArvore(arvore[i].subtarefas, subtarefaId)) {
        return true;
      }
    }
  }

  return false;
}

module.exports = {
  DetalhesTarefa,
  adicionarSubtarefaNaArvore,
  alternarSubtarefaNaArvore,
  excluirSubtarefaDaArvore,
};
