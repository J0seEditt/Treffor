import { useState } from 'react';

export default function FormularioTarefa({ aoCriarTarefa }) {
  const [titulo, setTitulo] = useState('');
  const [prioridade, setPrioridade] = useState('Média');
  const [observacoes, setObservacoes] = useState('');
  const [mostrarObservacoes, setMostrarObservacoes] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  async function lidarComEnvio(evento) {
    evento.preventDefault();
    const tituloLimpo = titulo.trim();
    if (!tituloLimpo) {
      setErro('Digite o título da tarefa.');
      return;
    }

    setErro('');
    setEnviando(true);
    try {
      await aoCriarTarefa({
        titulo: tituloLimpo,
        prioridade,
        observacoes: observacoes.trim(),
      });
      setTitulo('');
      setPrioridade('Média');
      setObservacoes('');
      setMostrarObservacoes(false);
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="formulario-tarefa" onSubmit={lidarComEnvio}>
      {erro && <div className="alerta-erro">{erro}</div>}

      <div className="linha-formulario-tarefa">
        <input
          type="text"
          className="campo-texto"
          placeholder="Nova tarefa..."
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          disabled={enviando}
        />

        <select
          className="campo-selecao"
          aria-label="Prioridade da tarefa"
          value={prioridade}
          onChange={(e) => setPrioridade(e.target.value)}
          disabled={enviando}
        >
          <option value="Baixa">Baixa</option>
          <option value="Média">Média</option>
          <option value="Alta">Alta</option>
        </select>

        <button type="submit" className="btn btn-primario" disabled={enviando}>
          {enviando ? 'Salvando...' : 'Adicionar'}
        </button>
      </div>

      <div className="extra-formulario-tarefa">
        <button
          type="button"
          className="link-alternar"
          onClick={() => setMostrarObservacoes((anterior) => !anterior)}
        >
          {mostrarObservacoes
            ? 'Ocultar observação'
            : '+ Adicionar observação (MongoDB)'}
        </button>

        {mostrarObservacoes && (
          <textarea
            className="area-texto"
            rows={2}
            placeholder="Detalhes opcionais da tarefa..."
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            disabled={enviando}
          />
        )}
      </div>
    </form>
  );
}
