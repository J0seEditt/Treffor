import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import PaginaLogin from './paginas/PaginaLogin';
import PaginaTarefas from './paginas/PaginaTarefas';
import {
  limparSessaoAutenticacao,
  obterTokenSalvo,
  obterUsuarioSalvo,
} from './servicos/api';

/**
 * Aplicação restrita a 2 telas principais:
 * - /login (Login e Cadastro)
 * - /tasks (Dashboard de Tarefas)
 */
export default function App() {
  const [usuario, setUsuario] = useState(() =>
    obterTokenSalvo() ? obterUsuarioSalvo() : null
  );

  function lidarComAutenticacao(usuarioAutenticado) {
    setUsuario(usuarioAutenticado);
  }

  function lidarComSaida() {
    limparSessaoAutenticacao();
    setUsuario(null);
  }

  const estaAutenticado = Boolean(usuario && obterTokenSalvo());

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            estaAutenticado ? (
              <Navigate to="/tasks" replace />
            ) : (
              <PaginaLogin aoAutenticar={lidarComAutenticacao} />
            )
          }
        />
        <Route
          path="/tasks"
          element={
            estaAutenticado ? (
              <PaginaTarefas usuario={usuario} aoSair={lidarComSaida} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="*"
          element={<Navigate to={estaAutenticado ? '/tasks' : '/login'} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
