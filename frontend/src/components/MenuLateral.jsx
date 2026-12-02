import { Link, NavLink } from 'react-router-dom';

export default function MenuLateral({
  usuario,
  quadros,
  abertoMobile,
  aoFecharMobile,
  aoAbrirNovoQuadro,
  aoSair
}) {
  return (
    <>
      <div
        className={`menu-overlay ${abertoMobile ? 'visivel' : ''}`}
        onClick={aoFecharMobile}
        aria-hidden="true"
      />

      <aside className={`menu-lateral ${abertoMobile ? 'aberto' : ''}`}>
        <div className="menu-topo">
          <div className="menu-marca">
            <Link to="/quadros" className="menu-marca-link" onClick={aoFecharMobile}>
              <span className="marca-icone">T</span>
              <span>Treffor</span>
            </Link>
            <button
              type="button"
              className="menu-fechar-mobile"
              onClick={aoFecharMobile}
              aria-label="Fechar menu"
            >
              ×
            </button>
          </div>

          <nav aria-label="Navegação principal">
            <p className="menu-secao-titulo">Navegação</p>
            <ul className="menu-lista">
              <li>
                <NavLink
                  to="/quadros"
                  end
                  className={({ isActive }) => `menu-item-link ${isActive ? 'ativo' : ''}`}
                  onClick={aoFecharMobile}
                >
                  Meus Quadros
                </NavLink>
              </li>
            </ul>
          </nav>

          <div>
            <p className="menu-secao-titulo">Seus Quadros ({quadros.length})</p>
            <ul className="menu-lista">
              {quadros.map((quadro) => (
                <li key={quadro.id}>
                  <NavLink
                    to={`/quadros/${quadro.id}`}
                    className={({ isActive }) => `menu-item-link ${isActive ? 'ativo' : ''}`}
                    onClick={aoFecharMobile}
                  >
                    <span
                      className="bolinha-cor"
                      style={{ backgroundColor: quadro.cor || '#0f766e' }}
                    />
                    <span>{quadro.titulo}</span>
                  </NavLink>
                </li>
              ))}
            </ul>

            <button
              type="button"
              className="btn btn-secundario btn-pequeno btn-bloco"
              style={{ marginTop: '0.6rem' }}
              onClick={() => {
                aoFecharMobile();
                aoAbrirNovoQuadro();
              }}
            >
              + Novo Quadro
            </button>
          </div>
        </div>

        <div className="menu-rodape">
          <div className="usuario-resumo">
            <span className="usuario-nome">{usuario?.nome}</span>
            <span className="usuario-email">{usuario?.email}</span>
          </div>
          <button type="button" className="btn btn-perigo btn-pequeno btn-bloco" onClick={aoSair}>
            Sair
          </button>
        </div>
      </aside>
    </>
  );
}
