import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Cadastro({ aoCadastrar }) {
  const navigate = useNavigate();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function lidarComEnvio(evento) {
    evento.preventDefault();
    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim().toLowerCase();

    if (nomeLimpo.length < 2) {
      setErro('Informe seu nome com pelo menos 2 caracteres.');
      return;
    }

    if (!REGEX_EMAIL.test(emailLimpo)) {
      setErro('Informe um e-mail válido.');
      return;
    }

    if (senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (senha !== confirmarSenha) {
      setErro('As senhas digitadas não conferem.');
      return;
    }

    try {
      setCarregando(true);
      setErro('');
      await aoCadastrar({ nome: nomeLimpo, email: emailLimpo, senha });
      navigate('/quadros');
    } catch (err) {
      setErro(err.message || 'Não foi possível concluir o cadastro.');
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
          Crie sua conta gratuita para começar a organizar suas atividades.
        </p>

        {erro && <div className="alerta-erro">{erro}</div>}

        <form onSubmit={lidarComEnvio}>
          <div className="campo-grupo">
            <label htmlFor="cadastro-nome">Nome</label>
            <input
              id="cadastro-nome"
              type="text"
              className="campo-entrada"
              placeholder="Seu nome completo"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="campo-grupo">
            <label htmlFor="cadastro-email">E-mail</label>
            <input
              id="cadastro-email"
              type="email"
              className="campo-entrada"
              placeholder="seuemail@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="campo-grupo">
            <label htmlFor="cadastro-senha">Senha</label>
            <input
              id="cadastro-senha"
              type="password"
              className="campo-entrada"
              placeholder="Mínimo 6 caracteres"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </div>

          <div className="campo-grupo">
            <label htmlFor="cadastro-confirmar">Confirmar senha</label>
            <input
              id="cadastro-confirmar"
              type="password"
              className="campo-entrada"
              placeholder="Repita a senha"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primario btn-bloco" disabled={carregando}>
            {carregando ? 'Cadastrando...' : 'Criar conta'}
          </button>
        </form>

        <p className="auth-rodape">
          Já possui uma conta? <Link to="/login">Fazer login</Link>
        </p>
      </section>
    </div>
  );
}
