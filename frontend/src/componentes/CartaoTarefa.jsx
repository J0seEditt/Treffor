import { useState } from 'react';
import ArvoreSubtarefas from './ArvoreSubtarefas';

function obterClassePrioridade(prioridade) {
  if (prioridade === 'Alta') return 'prioridade-alta';
  if (prioridade === 'Baixa') return 'prioridade-baixa';
  return 'prioridade-media';
}

function contarSubtarefas(subtarefas = []) {
  let total = 0;
  let concluidas = 0;

  for (const sub of subtarefas) {
    total += 1;
    if (sub.concluida) concluidas += 1;
    if (Array.isArray(sub.subtarefas) && sub.subtarefas.length > 0) {
      const aninhadas = contarSubtarefas(sub.subtarefas);
      total += aninhadas.total;
      concluidas += aninhadas.concluidas;
    }
  }
                       
  return { total, concluidas };
}

export default function CartaoTarefa({
  tarefa,
  aoAlternarTarefa,
  aoExcluirTarefa,
  aoAtualizarObservacoes,
  aoAdicionarSubtarefa,
  aoAlternarSubtarefa,
  aoExcluirSubtarefa,
}) {
  const [tituloNovaSubtarefa, setTituloNovaSubtarefa] = useState('');
  const [adicionandoSubtarefa, setAdicionandoSubtarefa] = useState(false);

  const [editandoObservacoes, setEditandoObservacoes] = useState(false);
  const [rascunhoObservacoes, setRascunhoObservacoes] = useState(
    tarefa.observacoes || ''
  );
  const [salvandoObservacoes, setSalvandoObservacoes] = useState(false);

  const resumoSubtarefas = contarSubtarefas(tarefa.subtarefas);

  async function lidarComNovaSubtarefaRaiz(evento) {
    evento.preventDefault();
    const tituloLimpo = tituloNovaSubtarefa.trim();
    if (!tituloLimpo) return;

    setAdicionandoSubtarefa(true);
    try {
      await aoAdicionarSubtarefa(tarefa.id, tituloLimpo, null);
      setTituloNovaSubtarefa('');
    } finally {
      setAdicionandoSubtarefa(false);
    }
  }

  async function lidarComSalvarObservacoes(evento) {
    evento.preventDefault();
    setSalvandoObservacoes(true);
    try {
      await aoAtualizarObservacoes(tarefa.id, rascunhoObservacoes);
      setEditandoObservacoes(false);
    } finally {
      setSalvandoObservacoes(false);
    }
  }

  return (
    <article className="cartao-tarefa">
      <div className="cabecalho-tarefa">
        <div className="info-principal-tarefa">
          <input
            type="checkbox"
            className="caixa-selecao-tarefa"
            aria-label={`Marcar "${tarefa.titulo}" como concluída`}
            checked={Boolean(tarefa.concluida)}
            onChange={() => aoAlternarTarefa(tarefa.id, !tarefa.concluida)}
          />

          <div className="bloco-titulo-tarefa">
            <span
              className={`titulo-tarefa ${tarefa.concluida ? 'concluida' : ''}`}
            >
              {tarefa.titulo}
            </span>

            <div className="metadados-tarefa">
              <span
                className={`badge-prioridade ${obterClassePrioridade(
                  tarefa.prioridade
                )}`}
              >
                {tarefa.prioridade}
              </span>
              {resumoSubtarefas.total > 0 && (
                <span>
                  {resumoSubtarefas.concluidas}/{resumoSubtarefas.total} subtarefas
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="acoes-cartao-tarefa">
          <button
            type="button"
            className="btn btn-fantasma"
            onClick={() => {
              setRascunhoObservacoes(tarefa.observacoes || '');
              setEditandoObservacoes((anterior) => !anterior);
            }}
          >
            {tarefa.observacoes ? 'Editar nota' : '+ Nota'}
          </button>

          <button
            type="button"
            className="btn btn-perigo-fantasma"
            onClick={() => aoExcluirTarefa(tarefa.id)}
          >
            Excluir
          </button>
        </div>
      </div>

      {(tarefa.observacoes || editandoObservacoes) && (
        <div className="secao-observacoes">
          {editandoObservacoes ? (
            <form
              className="editor-observacoes"
              onSubmit={lidarComSalvarObservacoes}
            >
              <textarea
                className="area-texto"
                rows={2}
                placeholder="Observações da tarefa (salvas no MongoDB)..."
                value={rascunhoObservacoes}
                onChange={(e) => setRascunhoObservacoes(e.target.value)}
                disabled={salvandoObservacoes}
              />
              <div className="acoes-editor-observacoes">
                <button
                  type="submit"
                  className="btn btn-primario btn-pequeno"
                  disabled={salvandoObservacoes}
                >
                  {salvandoObservacoes ? 'Salvando...' : 'Salvar nota'}
                </button>
                <button
                  type="button"
                  className="btn btn-contorno btn-pequeno"
                  onClick={() => setEditandoObservacoes(false)}
                  disabled={salvandoObservacoes}
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <p className="texto-observacoes">{tarefa.observacoes}</p>
          )}
        </div>
      )}

      <div className="secao-subtarefas">
        <div className="rotulo-subtarefas">Subtarefas </div>

        <ArvoreSubtarefas
          tarefaId={tarefa.id}
          subtarefas={tarefa.subtarefas}
          aoAlternarSubtarefa={aoAlternarSubtarefa}
          aoAdicionarSubtarefa={aoAdicionarSubtarefa}
          aoExcluirSubtarefa={aoExcluirSubtarefa}
        />

        <form
          className="formulario-subtarefa-inline"
          onSubmit={lidarComNovaSubtarefaRaiz}
        >
          <input
            type="text"
            className="campo-texto"
            placeholder="Adicionar subtarefa..."
            value={tituloNovaSubtarefa}
            onChange={(e) => setTituloNovaSubtarefa(e.target.value)}
            disabled={adicionandoSubtarefa}
          />
          <button
            type="submit"
            className="btn btn-contorno btn-pequeno"
            disabled={adicionandoSubtarefa}
          >
            + Subtarefa
          </button>
        </form>
      </div>
    </article>
  );
}
