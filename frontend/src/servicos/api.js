const CHAVE_TOKEN = 'tarefas_token_autenticacao';
const CHAVE_USUARIO = 'tarefas_usuario_autenticado';

export function obterTokenSalvo() {
  return localStorage.getItem(CHAVE_TOKEN);
}

export function obterUsuarioSalvo() {
  const bruto = localStorage.getItem(CHAVE_USUARIO);
  if (!bruto) return null;
  try {
    return JSON.parse(bruto);
  } catch {
    return null;
  }
}

export function salvarSessaoAutenticacao(token, usuario) {
  localStorage.setItem(CHAVE_TOKEN, token);
  localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
}

export function limparSessaoAutenticacao() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_USUARIO);
}

async function requisicaoApi(caminho, opcoes = {}) {
  const token = obterTokenSalvo();
  const cabecalhos = {
    'Content-Type': 'application/json',
    ...(opcoes.headers || {}),
  };

  if (token) {
    cabecalhos.Authorization = `Bearer ${token}`;
  }

  const resposta = await fetch(`/api${caminho}`, {
    ...opcoes,
    headers: cabecalhos,
  });

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    if (resposta.status === 401 && !caminho.startsWith('/autenticacao/')) {
      limparSessaoAutenticacao();
      window.location.href = '/login';
    }
    throw new Error(dados.erro || 'Erro ao comunicar com o servidor.');
  }

  return dados;
}

// Autenticação (dados salvos e consultados no banco relacional SQLite)
export function registrarUsuario(nomeUsuario, senha) {
  return requisicaoApi('/autenticacao/registrar', {
    method: 'POST',
    body: JSON.stringify({ nomeUsuario, senha }),
  });
}

export function entrarUsuario(nomeUsuario, senha) {
  return requisicaoApi('/autenticacao/entrar', {
    method: 'POST',
    body: JSON.stringify({ nomeUsuario, senha }),
  });
}

// Consulta híbrida: metadados do SQLite + árvore de subtarefas do MongoDB
export function buscarTarefas({ prioridade = '', status = '' } = {}) {
  const parametros = new URLSearchParams();
  if (prioridade) parametros.set('prioridade', prioridade);
  if (status) parametros.set('status', status);
  const consulta = parametros.toString();
  return requisicaoApi(`/tarefas${consulta ? `?${consulta}` : ''}`);
}

// Cria tarefa principal no SQLite e documento de detalhes/subtarefas no MongoDB
export function criarTarefa({ titulo, prioridade, observacoes = '' }) {
  return requisicaoApi('/tarefas', {
    method: 'POST',
    body: JSON.stringify({ titulo, prioridade, observacoes }),
  });
}

// Atualiza conclusão ou dados principais da tarefa no SQLite
export function alternarConclusaoTarefa(tarefaId, concluida) {
  return requisicaoApi(`/tarefas/${tarefaId}`, {
    method: 'PATCH',
    body: JSON.stringify({ concluida }),
  });
}

// Exclui tarefa no SQLite e seu documento vinculado no MongoDB
export function excluirTarefa(tarefaId) {
  return requisicaoApi(`/tarefas/${tarefaId}`, {
    method: 'DELETE',
  });
}

// Atualiza observações flexíveis armazenadas exclusivamente no MongoDB
export function atualizarObservacoesTarefa(tarefaId, observacoes) {
  return requisicaoApi(`/tarefas/${tarefaId}/detalhes`, {
    method: 'PATCH',
    body: JSON.stringify({ observacoes }),
  });
}

// Adiciona subtarefa na árvore do MongoDB (raiz ou dentro de outra subtarefa)
export function adicionarSubtarefa(tarefaId, titulo, subtarefaPaiId = null) {
  return requisicaoApi(`/tarefas/${tarefaId}/subtarefas`, {
    method: 'POST',
    body: JSON.stringify({ titulo, subtarefaPaiId }),
  });
}

// Marca/desmarca subtarefa dentro da árvore do MongoDB
export function alternarConclusaoSubtarefa(tarefaId, subtarefaId, concluida) {
  return requisicaoApi(`/tarefas/${tarefaId}/subtarefas/${subtarefaId}`, {
    method: 'PATCH',
    body: JSON.stringify({ concluida }),
  });
}

// Exclui subtarefa (e suas filhas) da árvore no MongoDB
export function excluirSubtarefa(tarefaId, subtarefaId) {
  return requisicaoApi(`/tarefas/${tarefaId}/subtarefas/${subtarefaId}`, {
    method: 'DELETE',
  });
}
