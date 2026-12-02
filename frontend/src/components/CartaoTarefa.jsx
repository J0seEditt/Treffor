import { useState } from 'react';
import { estaAtrasada, formatarDataBrasil } from '../utils/datas.js';

const ROTULOS_PRIORIDADE = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta'
};

export default function CartaoTarefa({
  tarefa,
  aoAlternarStatus,
  aoEditar,
  aoExcluir,
  aoAdicionarSubtarefa,
  aoAlternarSubtarefa,
  aoExcluirSubtarefa
}) {
  const [novaSubtarefa, setNovaSubtarefa] = useState('');
  const [erroSubtarefa, setErroSubtarefa] = useState('');

  const subtarefas = tarefa.subtarefas || [];
  const totalConcluidas = subtarefas.filter((item) => item.concluida).length;
  const prazoFormatado = formatarDataBrasil(tarefa.data_prevista);
  const atrasada = estaAtrasada(tarefa.data_prevista, tarefa.status);
  const estaConcluida = tarefa.status === 'concluida';

  async function lidarComNovaSubtarefa(evento) {
    evento.preventDefault();
    const tituloLimpo = novaSubtarefa.trim();
    if (!tituloLimpo) {
      setErroSubtarefa('Digite o título da subtarefa.');
      return;
    }

    try {
      setErroSubtarefa('');
      await aoAdicionarSubtarefa(tarefa._id, tituloLimpo);
      setNovaSubtarefa('');
    } catch (erro) {
      setErroSubtarefa(erro.message || 'Erro ao adicionar subtarefa.');
    }
  }

  return (
    <article className={`cartao-tarefa prioridade-${tarefa.prioridade} ${estaConcluida ? 'concluida' : ''}`}>
      <div className="cartao-tarefa-topo">
        <h3 className="cartao-tarefa-titulo">{tarefa.titulo}</h3>
      </div>

      {tarefa.descricao && <p className="cartao-tarefa-descricao">{tarefa.descricao}</p>}

      <div className="cartao-tarefa-meta">
        <span className={`tag-prioridade ${tarefa.prioridade}`}>
          {ROTULOS_PRIORIDADE[tarefa.prioridade] || 'Média'}
        </span>

        {prazoFormatado && (
          <span className={`tag-prazo ${atrasada ? 'atrasada' : ''}`}>
            Prazo: {prazoFormatado} {atrasada ? '(Atrasada)' : ''}
          </span>
        )}
      </div>

      <div className="subtarefas-bloco">
        <span className="subtarefas-cabecalho">
          Subtarefas ({totalConcluidas}/{subtarefas.length})
        </span>

        {subtarefas.length > 0 && (
          <ul className="subtarefas-lista">
            {subtarefas.map((sub) => (
              <li key={sub._id} className="subtarefa-item">
                <label className={`subtarefa-label ${sub.concluida ? 'feita' : ''}`}>
                  <input
                    type="checkbox"
                    checked={Boolean(sub.concluida)}
                    onChange={() => aoAlternarSubtarefa(tarefa._id, sub._id, !sub.concluida)}
                  />
                  <span>{sub.titulo}</span>
                </label>
                <button
                  type="button"
                  className="btn-remover-sub"
                  aria-label={`Remover subtarefa ${sub.titulo}`}
                  onClick={() => aoExcluirSubtarefa(tarefa._id, sub._id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <form className="form-subtarefa" onSubmit={lidarComNovaSubtarefa}>
          <input
            type="text"
            className="campo-entrada"
            placeholder="Adicionar subtarefa..."
            value={novaSubtarefa}
            maxLength={120}
            onChange={(e) => setNovaSubtarefa(e.target.value)}
          />
          <button type="submit" className="btn btn-secundario btn-pequeno">
            +
          </button>
        </form>
        {erroSubtarefa && <small style={{ color: 'var(--cor-perigo)' }}>{erroSubtarefa}</small>}
      </div>

      <div className="cartao-tarefa-rodape">
        <button
          type="button"
          className={`btn btn-pequeno ${estaConcluida ? 'btn-secundario' : 'btn-primario'}`}
          onClick={() =>
            aoAlternarStatus(tarefa._id, estaConcluida ? 'pendente' : 'concluida')
          }
        >
          {estaConcluida ? 'Mover para Pendentes' : 'Marcar como Concluída'}
        </button>

        <div className="acoes-linha">
          <button
            type="button"
            className="btn btn-secundario btn-pequeno"
            onClick={() => aoEditar(tarefa)}
          >
            Editar
          </button>
          <button
            type="button"
            className="btn btn-perigo btn-pequeno"
            onClick={() => aoExcluir(tarefa._id)}
          >
            Excluir
          </button>
        </div>
      </div>
    </article>
  );
}
