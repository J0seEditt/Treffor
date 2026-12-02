import { useEffect, useState } from 'react';
import { extrairDataInput } from '../utils/datas.js';

export default function ModalTarefa({ aberto, tarefaEmEdicao, aoFechar, aoSalvar }) {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [dataPrevista, setDataPrevista] = useState('');
  const [prioridade, setPrioridade] = useState('media');
  const [status, setStatus] = useState('pendente');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    setTitulo(tarefaEmEdicao?.titulo || '');
    setDescricao(tarefaEmEdicao?.descricao || '');
    setDataPrevista(extrairDataInput(tarefaEmEdicao?.data_prevista));
    setPrioridade(tarefaEmEdicao?.prioridade || 'media');
    setStatus(tarefaEmEdicao?.status || 'pendente');
    setErro('');
  }, [aberto, tarefaEmEdicao]);

  if (!aberto) {
    return null;
  }

  async function lidarComEnvio(evento) {
    evento.preventDefault();
    const tituloLimpo = titulo.trim();

    if (!tituloLimpo) {
      setErro('Informe o título ou assunto da tarefa.');
      return;
    }

    try {
      setSalvando(true);
      setErro('');
      await aoSalvar({
        titulo: tituloLimpo,
        descricao: descricao.trim(),
        data_prevista: dataPrevista || null,
        prioridade,
        status
      });
      aoFechar();
    } catch (err) {
      setErro(err.message || 'Não foi possível salvar a tarefa.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="modal-fundo" role="dialog" aria-modal="true">
      <div className="modal-caixa">
        <div className="modal-cabecalho">
          <h2>{tarefaEmEdicao ? 'Editar Tarefa' : 'Nova Tarefa'}</h2>
          <button
            type="button"
            className="btn-fechar-modal"
            aria-label="Fechar modal"
            onClick={aoFechar}
          >
            ×
          </button>
        </div>

        {erro && <div className="alerta-erro">{erro}</div>}

        <form onSubmit={lidarComEnvio}>
          <div className="campo-grupo">
            <label htmlFor="tarefa-titulo">Título ou assunto *</label>
            <input
              id="tarefa-titulo"
              type="text"
              className="campo-entrada"
              placeholder="Ex.: Entregar trabalho de Web 2"
              maxLength={120}
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
            />
          </div>

          <div className="campo-grupo">
            <label htmlFor="tarefa-descricao">Descrição</label>
            <textarea
              id="tarefa-descricao"
              className="campo-entrada"
              placeholder="Detalhes, lembretes ou observações da tarefa"
              maxLength={1000}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </div>

          <div className="linha-dupla">
            <div className="campo-grupo">
              <label htmlFor="tarefa-prazo">Data prevista</label>
              <input
                id="tarefa-prazo"
                type="date"
                className="campo-entrada"
                value={dataPrevista}
                onChange={(e) => setDataPrevista(e.target.value)}
              />
            </div>

            <div className="campo-grupo">
              <label htmlFor="tarefa-prioridade">Prioridade</label>
              <select
                id="tarefa-prioridade"
                className="campo-entrada"
                value={prioridade}
                onChange={(e) => setPrioridade(e.target.value)}
              >
                <option value="baixa">Baixa</option>
                <option value="media">Média</option>
                <option value="alta">Alta</option>
              </select>
            </div>
          </div>

          {tarefaEmEdicao && (
            <div className="campo-grupo">
              <label htmlFor="tarefa-status">Status</label>
              <select
                id="tarefa-status"
                className="campo-entrada"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="pendente">Pendente</option>
                <option value="concluida">Concluída</option>
              </select>
            </div>
          )}

          <div className="modal-acoes">
            <button type="button" className="btn btn-secundario" onClick={aoFechar}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primario" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar Tarefa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
