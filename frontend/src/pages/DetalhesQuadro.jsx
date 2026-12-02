import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import LayoutPainel from '../components/LayoutPainel.jsx';
import CartaoTarefa from '../components/CartaoTarefa.jsx';
import ModalTarefa from '../components/ModalTarefa.jsx';

export default function DetalhesQuadro({
  usuario,
  quadros,
  tarefas,
  aoAbrirNovoQuadro,
  aoCriarTarefa,
  aoEditarTarefa,
  aoAlternarStatusTarefa,
  aoExcluirTarefa,
  aoAdicionarSubtarefa,
  aoAlternarSubtarefa,
  aoExcluirSubtarefa,
  aoSair
}) {
  const { id } = useParams();
  const quadroId = Number(id);
  const quadro = quadros.find((item) => item.id === quadroId);

  const [modalTarefaAberto, setModalTarefaAberto] = useState(false);
  const [tarefaEmEdicao, setTarefaEmEdicao] = useState(null);

  const tarefasDoQuadro = tarefas.filter((tarefa) => tarefa.quadro_id === quadroId);
  const tarefasPendentes = tarefasDoQuadro.filter((tarefa) => tarefa.status !== 'concluida');
  const tarefasConcluidas = tarefasDoQuadro.filter((tarefa) => tarefa.status === 'concluida');

  function abrirModalNovaTarefa() {
    setTarefaEmEdicao(null);
    setModalTarefaAberto(true);
  }

  function abrirModalEditarTarefa(tarefa) {
    setTarefaEmEdicao(tarefa);
    setModalTarefaAberto(true);
  }

  async function salvarTarefa(dados) {
    if (tarefaEmEdicao) {
      await aoEditarTarefa(tarefaEmEdicao._id, dados);
    } else {
      await aoCriarTarefa(quadroId, dados);
    }
  }

  async function confirmarExclusaoTarefa(tarefaId) {
    const confirmou = window.confirm('Deseja realmente excluir esta tarefa?');
    if (!confirmou) return;
    await aoExcluirTarefa(tarefaId);
  }

  return (
    <LayoutPainel
      usuario={usuario}
      quadros={quadros}
      aoAbrirNovoQuadro={aoAbrirNovoQuadro}
      aoSair={aoSair}
    >
      {!quadro ? (
        <div className="estado-vazio">
          <p>Quadro não encontrado.</p>
          <Link to="/quadros" className="btn btn-primario" style={{ marginTop: '0.85rem' }}>
            Voltar para Meus Quadros
          </Link>
        </div>
      ) : (
        <>
          <div className="cabecalho-pagina">
            <div className="cabecalho-quadro-detalhe">
              <span
                className="indicador-cor-quadro"
                style={{ backgroundColor: quadro.cor || '#0f766e' }}
              />
              <div>
                <h1>{quadro.titulo}</h1>
                <p className="cabecalho-subtitulo">
                  {quadro.descricao || 'Organize as tarefas deste quadro entre Pendentes e Concluídas.'}
                </p>
              </div>
            </div>

            <div className="acoes-linha">
              <Link to="/quadros" className="btn btn-secundario">
                ← Quadros
              </Link>
              <button type="button" className="btn btn-primario" onClick={abrirModalNovaTarefa}>
                + Nova Tarefa
              </button>
            </div>
          </div>

          <section className="kanban-colunas">
            <div className="kanban-coluna">
              <div className="kanban-coluna-cabecalho">
                <h2>Pendentes</h2>
                <span className="contador-badge">{tarefasPendentes.length}</span>
              </div>

              {tarefasPendentes.length === 0 ? (
                <div className="estado-vazio">Nenhuma tarefa pendente neste quadro.</div>
              ) : (
                <div className="kanban-lista-cartoes">
                  {tarefasPendentes.map((tarefa) => (
                    <CartaoTarefa
                      key={tarefa._id}
                      tarefa={tarefa}
                      aoAlternarStatus={aoAlternarStatusTarefa}
                      aoEditar={abrirModalEditarTarefa}
                      aoExcluir={confirmarExclusaoTarefa}
                      aoAdicionarSubtarefa={aoAdicionarSubtarefa}
                      aoAlternarSubtarefa={aoAlternarSubtarefa}
                      aoExcluirSubtarefa={aoExcluirSubtarefa}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="kanban-coluna">
              <div className="kanban-coluna-cabecalho">
                <h2>Concluídas</h2>
                <span className="contador-badge">{tarefasConcluidas.length}</span>
              </div>

              {tarefasConcluidas.length === 0 ? (
                <div className="estado-vazio">Nenhuma tarefa concluída ainda.</div>
              ) : (
                <div className="kanban-lista-cartoes">
                  {tarefasConcluidas.map((tarefa) => (
                    <CartaoTarefa
                      key={tarefa._id}
                      tarefa={tarefa}
                      aoAlternarStatus={aoAlternarStatusTarefa}
                      aoEditar={abrirModalEditarTarefa}
                      aoExcluir={confirmarExclusaoTarefa}
                      aoAdicionarSubtarefa={aoAdicionarSubtarefa}
                      aoAlternarSubtarefa={aoAlternarSubtarefa}
                      aoExcluirSubtarefa={aoExcluirSubtarefa}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          <ModalTarefa
            aberto={modalTarefaAberto}
            tarefaEmEdicao={tarefaEmEdicao}
            aoFechar={() => setModalTarefaAberto(false)}
            aoSalvar={salvarTarefa}
          />
        </>
      )}
    </LayoutPainel>
  );
}
