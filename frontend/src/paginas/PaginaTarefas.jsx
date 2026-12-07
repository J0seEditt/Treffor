import { useCallback, useEffect, useState } from 'react';
import Cabecalho from '../componentes/Cabecalho';
import FormularioTarefa from '../componentes/FormularioTarefa';
import FiltrosTarefa from '../componentes/FiltrosTarefa';
import CartaoTarefa from '../componentes/CartaoTarefa';
import {
  adicionarSubtarefa,
  alternarConclusaoSubtarefa,
  alternarConclusaoTarefa,
  atualizarObservacoesTarefa,
  buscarTarefas,
  criarTarefa,
  excluirSubtarefa,
  excluirTarefa,
} from '../servicos/api';

/**
 * Tela 2: Dashboard de Tarefas (/tasks)
 * Consome a API híbrida que combina metadados estruturados (SQLite)
 * com detalhes flexíveis e árvore de subtarefas (MongoDB).
 */
export default function PaginaTarefas({ usuario, aoSair }) {
  const [tarefas, setTarefas] = useState([]);
  const [filtroStatus, setFiltroStatus] = useState('');
  const [filtroPrioridade, setFiltroPrioridade] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregarTarefas = useCallback(async () => {
    setErro('');
    setCarregando(true);
    try {
      const dados = await buscarTarefas({
        prioridade: filtroPrioridade,
        status: filtroStatus,
      });
      setTarefas(dados.tarefas || []);
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }, [filtroPrioridade, filtroStatus]);

  useEffect(() => {
    carregarTarefas();
  }, [carregarTarefas]);

  function substituirTarefaNaLista(tarefaAtualizada) {
    setTarefas((anterior) =>
      anterior.map((item) =>
        item.id === tarefaAtualizada.id ? tarefaAtualizada : item
      )
    );
  }

  async function lidarComCriarTarefa(dadosTarefa) {
    setErro('');
    await criarTarefa(dadosTarefa);
    await carregarTarefas();
  }

  async function lidarComAlternarTarefa(tarefaId, concluida) {
    setErro('');
    try {
      const { tarefa } = await alternarConclusaoTarefa(tarefaId, concluida);
      if (
        (filtroStatus === 'pendentes' && tarefa.concluida) ||
        (filtroStatus === 'concluidas' && !tarefa.concluida)
      ) {
        setTarefas((anterior) => anterior.filter((item) => item.id !== tarefaId));
      } else {
        substituirTarefaNaLista(tarefa);
      }
    } catch (err) {
      setErro(err.message);
    }
  }

  async function lidarComExcluirTarefa(tarefaId) {
    setErro('');
    try {
      await excluirTarefa(tarefaId);
      setTarefas((anterior) => anterior.filter((item) => item.id !== tarefaId));
    } catch (err) {
      setErro(err.message);
    }
  }

  async function lidarComAtualizarObservacoes(tarefaId, observacoes) {
    setErro('');
    try {
      const { tarefa } = await atualizarObservacoesTarefa(tarefaId, observacoes);
      substituirTarefaNaLista(tarefa);
    } catch (err) {
      setErro(err.message);
    }
  }

  async function lidarComAdicionarSubtarefa(tarefaId, titulo, subtarefaPaiId) {
    setErro('');
    try {
      const { tarefa } = await adicionarSubtarefa(
        tarefaId,
        titulo,
        subtarefaPaiId
      );
      substituirTarefaNaLista(tarefa);
    } catch (err) {
      setErro(err.message);
    }
  }

  async function lidarComAlternarSubtarefa(tarefaId, subtarefaId, concluida) {
    setErro('');
    try {
      const { tarefa } = await alternarConclusaoSubtarefa(
        tarefaId,
        subtarefaId,
        concluida
      );
      substituirTarefaNaLista(tarefa);
    } catch (err) {
      setErro(err.message);
    }
  }

  async function lidarComExcluirSubtarefa(tarefaId, subtarefaId) {
    setErro('');
    try {
      const { tarefa } = await excluirSubtarefa(tarefaId, subtarefaId);
      substituirTarefaNaLista(tarefa);
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <div>
      <Cabecalho usuario={usuario} aoSair={aoSair} />

      <main className="container">
        <FormularioTarefa aoCriarTarefa={lidarComCriarTarefa} />

        <FiltrosTarefa
          filtroStatus={filtroStatus}
          filtroPrioridade={filtroPrioridade}
          aoMudarStatus={setFiltroStatus}
          aoMudarPrioridade={setFiltroPrioridade}
          totalTarefas={tarefas.length}
        />

        {erro && <div className="alerta-erro">{erro}</div>}

        {carregando ? (
          <div className="estado-vazio">Carregando tarefas...</div>
        ) : tarefas.length === 0 ? (
          <div className="estado-vazio">
            Nenhuma tarefa encontrada. Adicione sua primeira tarefa acima.
          </div>
        ) : (
          <div className="lista-tarefas">
            {tarefas.map((tarefa) => (
              <CartaoTarefa
                key={tarefa.id}
                tarefa={tarefa}
                aoAlternarTarefa={lidarComAlternarTarefa}
                aoExcluirTarefa={lidarComExcluirTarefa}
                aoAtualizarObservacoes={lidarComAtualizarObservacoes}
                aoAdicionarSubtarefa={lidarComAdicionarSubtarefa}
                aoAlternarSubtarefa={lidarComAlternarSubtarefa}
                aoExcluirSubtarefa={lidarComExcluirSubtarefa}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
