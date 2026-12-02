import { Link } from 'react-router-dom';
import LayoutPainel from '../components/LayoutPainel.jsx';

export default function Quadros({
  usuario,
  quadros,
  aoAbrirNovoQuadro,
  aoEditarQuadro,
  aoExcluirQuadro,
  aoSair
}) {
  async function confirmarExclusao(quadro) {
    const confirmou = window.confirm(
      `Deseja excluir o quadro "${quadro.titulo}"? Todas as tarefas dele também serão removidas.`
    );
    if (!confirmou) return;
    await aoExcluirQuadro(quadro.id);
  }

  return (
    <LayoutPainel
      usuario={usuario}
      quadros={quadros}
      aoAbrirNovoQuadro={aoAbrirNovoQuadro}
      aoSair={aoSair}
    >
      <div className="cabecalho-pagina">
        <div>
          <h1>Meus Quadros</h1>
          <p className="cabecalho-subtitulo">
            Escolha um quadro para visualizar suas tarefas ou crie um novo espaço de organização.
          </p>
        </div>

        <button type="button" className="btn btn-primario" onClick={aoAbrirNovoQuadro}>
          + Novo Quadro
        </button>
      </div>

      {quadros.length === 0 ? (
        <div className="estado-vazio">
          <p>Você ainda não possui quadros cadastrados.</p>
          <button
            type="button"
            className="btn btn-primario"
            style={{ marginTop: '0.85rem' }}
            onClick={aoAbrirNovoQuadro}
          >
            Criar meu primeiro quadro
          </button>
        </div>
      ) : (
        <section className="grade-quadros">
          {quadros.map((quadro) => (
            <article key={quadro.id} className="cartao-quadro">
              <div
                className="cartao-quadro-faixa"
                style={{ backgroundColor: quadro.cor || '#0f766e' }}
              />
              <div className="cartao-quadro-corpo">
                <h2 className="cartao-quadro-titulo">{quadro.titulo}</h2>
                <p className="cartao-quadro-descricao">
                  {quadro.descricao || 'Sem descrição cadastrada.'}
                </p>
              </div>

              <div className="cartao-quadro-rodape">
                <Link to={`/quadros/${quadro.id}`} className="btn btn-primario btn-pequeno">
                  Abrir quadro
                </Link>

                <div className="acoes-linha">
                  <button
                    type="button"
                    className="btn btn-secundario btn-pequeno"
                    onClick={() => aoEditarQuadro(quadro)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn btn-perigo btn-pequeno"
                    onClick={() => confirmarExclusao(quadro)}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </LayoutPainel>
  );
}
