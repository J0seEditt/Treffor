import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login({ aoEntrar }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function lidarComEnvio(evento) {
    evento.preventDefault();
    const emailLimpo = email.trim().toLowerCase();

    if (!REGEX_EMAIL.test(emailLimpo)) {
      setErro('Informe um e-mail válido.');
      return;
    }

    if (!senha) {
      setErro('Informe sua senha.');
      return;
    }

    try {
      setCarregando(true);
      setErro('');
      await aoEntrar({ email: emailLimpo, senha });
      navigate('/quadros');
    } catch (err) {
      setErro(err.message || 'Não foi possível fazer login.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="auth-container">
      <section className="auth-cartao">
        <div className="auth-marca">
          <span className="marca-icone">T</span>
          <h1>Treffor</h1>
        </div>
        <p className="auth-subtitulo">
          Entre na sua conta para organizar seus quadros e tarefas pessoais.
        </p>

        {erro && <div className="alerta-erro">{erro}</div>}

        <form onSubmit={lidarComEnvio}>
          <div className="campo-grupo">
            <label htmlFor="login-email">E-mail</label>
            <input
              id="login-email"
              type="email"
              className="campo-entrada"
              placeholder="seuemail@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="campo-grupo">
            <label htmlFor="login-senha">Senha</label>
            <input
              id="login-senha"
              type="password"
              className="campo-entrada"
              placeholder="Digite sua senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primario btn-bloco" disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p className="auth-rodape">
          Ainda não tem conta? <Link to="/cadastro">Criar cadastro</Link>
        </p>
      </section>
    </div>
  );
}
