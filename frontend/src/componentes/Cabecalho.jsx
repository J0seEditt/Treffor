export default function Cabecalho({ usuario, aoSair }) {
  return (
    <header className="cabecalho-app">
      <div className="conteudo-cabecalho">
        <div className="marca-cabecalho">
          <h1 className="titulo-cabecalho">Minhas Tarefas</h1>
          <span className="subtitulo-cabecalho">SQLite + MongoDB</span>
        </div>

        {usuario && (
          <div className="usuario-cabecalho">
            <span>Olá, {usuario.nomeUsuario}</span>
            <button type="button" className="btn btn-sair" onClick={aoSair}>
              Sair
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
