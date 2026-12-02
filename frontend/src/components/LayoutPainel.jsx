import { useState } from 'react';
import MenuLateral from './MenuLateral.jsx';

export default function LayoutPainel({
  usuario,
  quadros,
  aoAbrirNovoQuadro,
  aoSair,
  children
}) {
  const [menuAbertoMobile, setMenuAbertoMobile] = useState(false);

  return (
    <div className="layout-painel">
      <MenuLateral
        usuario={usuario}
        quadros={quadros}
        abertoMobile={menuAbertoMobile}
        aoFecharMobile={() => setMenuAbertoMobile(false)}
        aoAbrirNovoQuadro={aoAbrirNovoQuadro}
        aoSair={aoSair}
      />

      <div className="area-conteudo">
        <header className="barra-mobile">
          <div className="menu-marca-link">
            <span className="marca-icone">T</span>
            <span>Treffor</span>
          </div>
          <button
            type="button"
            className="btn-menu-mobile"
            onClick={() => setMenuAbertoMobile(true)}
          >
            Menu
          </button>
        </header>

        <main className="conteudo-principal">{children}</main>
      </div>
    </div>
  );
}
