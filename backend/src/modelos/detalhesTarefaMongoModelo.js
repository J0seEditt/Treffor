const mongoose = require('mongoose');

/**
 * [BANCO NÃO RELACIONAL - MONGODB]
 * Schema responsável por armazenar os dados flexíveis de cada tarefa:
 * - tarefaSqlId: chave lógica que vincula este documento ao `tarefas.id` do banco relacional SQL.
 * - usuarioId: referência ao usuário proprietário no SQL para dupla validação.
 * - observacoes: campo flexível de observações/detalhes adicionais.
 * - subtarefas: árvore aninhada (recursiva) de subtarefas, aproveitando documentos do MongoDB.
 */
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
    // Cada item em `subtarefas` possui: { id: string, titulo: string, concluida: boolean, subtarefas: [...] }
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

/**
 * Cria um novo nó de subtarefa com ObjectId único do MongoDB e lista filha vazia.
 */
function criarNoSubtarefa(titulo) {
  return {
    id: new mongoose.Types.ObjectId().toString(),
    titulo: titulo.trim(),
    concluida: false,
    subtarefas: [],
  };
}

/**
 * Insere uma nova subtarefa na raiz da árvore (se subtarefaPaiId for nulo)
 * ou de forma recursiva dentro de uma subtarefa existente.
 */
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

/**
 * Percorre a árvore recursivamente para marcar/desmarcar uma subtarefa pelo seu ID.
 */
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

/**
 * Remove uma subtarefa (e suas eventuais subtarefas filhas) recursivamente da árvore.
 */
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
