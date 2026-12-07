import { useState } from 'react';

/**
 * Componente recursivo que renderiza a árvore aninhada de subtarefas
 * armazenada no MongoDB para uma tarefa principal.
 */
export default function ArvoreSubtarefas({
  tarefaId,
  subtarefas,
  aoAlternarSubtarefa,
  aoAdicionarSubtarefa,
  aoExcluirSubtarefa,
  aninhada = false,
}) {
  const [respondendoParaId, setRespondendoParaId] = useState(null);
  const [tituloFilha, setTituloFilha] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (!subtarefas || subtarefas.length === 0) {
    return null;
  }

  async function lidarComEnvioFilha(evento, subtarefaPaiId) {
    evento.preventDefault();
    const tituloLimpo = tituloFilha.trim();
    if (!tituloLimpo) return;

    setEnviando(true);
    try {
      await aoAdicionarSubtarefa(tarefaId, tituloLimpo, subtarefaPaiId);
      setTituloFilha('');
      setRespondendoParaId(null);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <ul className={`lista-subtarefas ${aninhada ? 'aninhada' : ''}`}>
      {subtarefas.map((subtarefa) => {
        const estaAdicionandoFilha = respondendoParaId === subtarefa.id;

        return (
          <li key={subtarefa.id}>
            <div className="linha-subtarefa">
              <label className="principal-subtarefa">
                <input
                  type="checkbox"
                  className="caixa-selecao-subtarefa"
                  checked={Boolean(subtarefa.concluida)}
                  onChange={() =>
                    aoAlternarSubtarefa(tarefaId, subtarefa.id, !subtarefa.concluida)
                  }
                />
                <span
                  className={`titulo-subtarefa ${
                    subtarefa.concluida ? 'concluida' : ''
                  }`}
                >
                  {subtarefa.titulo}
                </span>
              </label>

              <div className="acoes-subtarefa">
                <button
                  type="button"
                  className="btn btn-fantasma"
                  onClick={() => {
                    setRespondendoParaId(
                      estaAdicionandoFilha ? null : subtarefa.id
                    );
                    setTituloFilha('');
                  }}
                >
                  + Sub
                </button>
                <button
                  type="button"
                  className="btn btn-perigo-fantasma"
                  aria-label={`Excluir subtarefa ${subtarefa.titulo}`}
                  onClick={() => aoExcluirSubtarefa(tarefaId, subtarefa.id)}
                >
                  Excluir
                </button>
              </div>
            </div>

            {estaAdicionandoFilha && (
              <form
                className="formulario-subtarefa-inline aninhado"
                onSubmit={(e) => lidarComEnvioFilha(e, subtarefa.id)}
              >
                <input
                  type="text"
                  className="campo-texto"
                  placeholder={`Subtarefa em "${subtarefa.titulo}"...`}
                  value={tituloFilha}
                  onChange={(e) => setTituloFilha(e.target.value)}
                  disabled={enviando}
                  autoFocus
                />
                <button
                  type="submit"
                  className="btn btn-primario btn-pequeno"
                  disabled={enviando}
                >
                  Salvar
                </button>
                <button
                  type="button"
                  className="btn btn-contorno btn-pequeno"
                  onClick={() => setRespondendoParaId(null)}
                  disabled={enviando}
                >
                  Cancelar
                </button>
              </form>
            )}

            {Array.isArray(subtarefa.subtarefas) &&
              subtarefa.subtarefas.length > 0 && (
                <ArvoreSubtarefas
                  tarefaId={tarefaId}
                  subtarefas={subtarefa.subtarefas}
                  aoAlternarSubtarefa={aoAlternarSubtarefa}
                  aoAdicionarSubtarefa={aoAdicionarSubtarefa}
                  aoExcluirSubtarefa={aoExcluirSubtarefa}
                  aninhada
                />
              )}
          </li>
        );
      })}
    </ul>
  );
}
