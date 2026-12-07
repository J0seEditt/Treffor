import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Cabecalho from '../componentes/Cabecalho';
import {
  entrarUsuario,
  registrarUsuario,
  salvarSessaoAutenticacao,
} from '../servicos/api';

/**
 * Tela 1: Login / Cadastro (/login)
 * Autentica ou cadastra o usuário no banco relacional SQLite e armazena o JWT.
 */
export default function PaginaLogin({ aoAutenticar }) {
  const navegar = useNavigate();
  const [modo, setModo] = useState('entrar'); // 'entrar' | 'registrar'
  const [nomeUsuario, setNomeUsuario] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function lidarComEnvio(evento) {
    evento.preventDefault();
    setErro('');

    const usuarioLimpo = nomeUsuario.trim();
    if (!usuarioLimpo || !senha) {
      setErro('Preencha usuário e senha.');
      return;
    }

    setCarregando(true);
    try {
      const dados =
        modo === 'entrar'
          ? await entrarUsuario(usuarioLimpo, senha)
          : await registrarUsuario(usuarioLimpo, senha);

      // Armazena o token JWT no navegador (localStorage)
      salvarSessaoAutenticacao(dados.token, dados.usuario);
      aoAutenticar(dados.usuario);
      navegar('/tasks', { replace: true });
    } catch (err) {
      setErro(err.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="pagina-login">
      <Cabecalho />

      <main className="container-login">
        <section className="cartao-login">
          <h2 className="titulo-login">
            {modo === 'entrar' ? 'Acessar conta' : 'Criar nova conta'}
          </h2>
          <p className="descricao-login">
            Gerencie suas tarefas pessoais e subtarefas em um só lugar.
          </p>

          <div className="abas-login" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={modo === 'entrar'}
              className={`aba-login ${modo === 'entrar' ? 'ativa' : ''}`}
              onClick={() => {
                setModo('entrar');
                setErro('');
              }}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={modo === 'registrar'}
              className={`aba-login ${modo === 'registrar' ? 'ativa' : ''}`}
              onClick={() => {
                setModo('registrar');
                setErro('');
              }}
            >
              Criar conta
            </button>
          </div>

          {erro && <div className="alerta-erro">{erro}</div>}

          <form onSubmit={lidarComEnvio}>
            <div className="grupo-formulario">
              <label htmlFor="nomeUsuario" className="rotulo-formulario">
                Usuário
              </label>
              <input
                id="nomeUsuario"
                type="text"
                className="campo-texto"
                placeholder="Digite seu usuário"
                value={nomeUsuario}
                onChange={(e) => setNomeUsuario(e.target.value)}
                disabled={carregando}
                autoComplete="username"
              />
            </div>

            <div className="grupo-formulario">
              <label htmlFor="senha" className="rotulo-formulario">
                Senha
              </label>
              <input
                id="senha"
                type="password"
                className="campo-texto"
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                disabled={carregando}
                autoComplete={
                  modo === 'entrar' ? 'current-password' : 'new-password'
                }
              />
            </div>

            <button
              type="submit"
              className="btn btn-primario botao-enviar-login"
              disabled={carregando}
            >
              {carregando
                ? 'Aguarde...'
                : modo === 'entrar'
                ? 'Entrar'
                : 'Cadastrar'}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
