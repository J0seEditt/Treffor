export default function FiltrosTarefa({
  filtroStatus,
  filtroPrioridade,
  aoMudarStatus,
  aoMudarPrioridade,
  totalTarefas,
}) {
  return (
    <div className="barra-filtros">
      <div className="abas-filtro" role="group" aria-label="Filtrar por status">
        <button
          type="button"
          className={`aba-filtro ${filtroStatus === '' ? 'ativa' : ''}`}
          onClick={() => aoMudarStatus('')}
        >
          Todas
        </button>
        <button
          type="button"
          className={`aba-filtro ${filtroStatus === 'pendentes' ? 'ativa' : ''}`}
          onClick={() => aoMudarStatus('pendentes')}
        >
          Pendentes
        </button>
        <button
          type="button"
          className={`aba-filtro ${filtroStatus === 'concluidas' ? 'ativa' : ''}`}
          onClick={() => aoMudarStatus('concluidas')}
        >
          Concluídas
        </button>
      </div>

      <div className="filtros-direita">
        <select
          className="campo-selecao selecao-filtro"
          aria-label="Filtrar por prioridade"
          value={filtroPrioridade}
          onChange={(e) => aoMudarPrioridade(e.target.value)}
        >
          <option value="">Todas as prioridades</option>
          <option value="Alta">Prioridade: Alta</option>
          <option value="Média">Prioridade: Média</option>
          <option value="Baixa">Prioridade: Baixa</option>
        </select>

        <span className="contagem-tarefas">
          {totalTarefas} {totalTarefas === 1 ? 'tarefa' : 'tarefas'}
        </span>
      </div>
    </div>
  );
}
