import { useEffect, useState } from 'react';

const CORES_QUADRO = ['#0f766e', '#2563eb', '#7c3aed', '#d97706', '#dc2626', '#334155'];

export default function ModalQuadro({ aberto, quadroEmEdicao, aoFechar, aoSalvar }) {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [cor, setCor] = useState(CORES_QUADRO[0]);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    setTitulo(quadroEmEdicao?.titulo || '');
    setDescricao(quadroEmEdicao?.descricao || '');
    setCor(quadroEmEdicao?.cor || CORES_QUADRO[0]);
    setErro('');
  }, [aberto, quadroEmEdicao]);

  if (!aberto) {
    return null;
  }

  async function lidarComEnvio(evento) {
    evento.preventDefault();
    const tituloLimpo = titulo.trim();

    if (!tituloLimpo) {
      setErro('Informe o título do quadro.');
      return;
    }

    try {
      setSalvando(true);
      setErro('');
      await aoSalvar({
        titulo: tituloLimpo,
        descricao: descricao.trim(),
        cor
      });
      aoFechar();
    } catch (err) {
      setErro(err.message || 'Não foi possível salvar o quadro.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="modal-fundo" role="dialog" aria-modal="true">
      <div className="modal-caixa">
        <div className="modal-cabecalho">
          <h2>{quadroEmEdicao ? 'Editar Quadro' : 'Novo Quadro'}</h2>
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
            <label htmlFor="quadro-titulo">Título do quadro *</label>
            <input
              id="quadro-titulo"
              type="text"
              className="campo-entrada"
              placeholder="Ex.: Estudos ADS, Trabalho..."
              maxLength={100}
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
            />
          </div>

          <div className="campo-grupo">
            <label htmlFor="quadro-descricao">Descrição (opcional)</label>
            <textarea
              id="quadro-descricao"
              className="campo-entrada"
              placeholder="Breve descrição sobre o objetivo deste quadro"
              maxLength={255}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
            />
          </div>

          <div className="campo-grupo">
            <label>Cor de identificação</label>
            <div className="seletor-cores">
              {CORES_QUADRO.map((opcao) => (
                <button
                  key={opcao}
                  type="button"
                  className={`opcao-cor ${cor === opcao ? 'selecionada' : ''}`}
                  style={{ backgroundColor: opcao }}
                  aria-label={`Selecionar cor ${opcao}`}
                  onClick={() => setCor(opcao)}
                />
              ))}
            </div>
          </div>

          <div className="modal-acoes">
            <button type="button" className="btn btn-secundario" onClick={aoFechar}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primario" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar Quadro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
