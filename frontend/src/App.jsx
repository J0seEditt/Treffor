import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import RotaProtegida from './components/RotaProtegida.jsx';
import ModalQuadro from './components/ModalQuadro.jsx';
import Login from './pages/Login.jsx';
import Cadastro from './pages/Cadastro.jsx';
import Quadros from './pages/Quadros.jsx';
import DetalhesQuadro from './pages/DetalhesQuadro.jsx';
import { quadrosExemplo, tarefasExemplo, usuarioExemplo } from './data/dadosExemplo.js';

export default function App() {
  // Na Etapa 11 estes estados locais serão integrados com a API REST via Fetch API
  const [usuario, setUsuario] = useState(null);
  const [quadros, setQuadros] = useState(quadrosExemplo);
  const [tarefas, setTarefas] = useState(tarefasExemplo);

  const [modalQuadroAberto, setModalQuadroAberto] = useState(false);
  const [quadroEmEdicao, setQuadroEmEdicao] = useState(null);

  function entrar({ email }) {
    setUsuario({ ...usuarioExemplo, email });
  }

  function cadastrar({ nome, email }) {
    setUsuario({ id: Date.now(), nome, email });
  }

  function sair() {
    setUsuario(null);
  }

  function abrirNovoQuadro() {
    setQuadroEmEdicao(null);
    setModalQuadroAberto(true);
  }

  function abrirEditarQuadro(quadro) {
    setQuadroEmEdicao(quadro);
    setModalQuadroAberto(true);
  }

  function salvarQuadro(dados) {
    if (quadroEmEdicao) {
      setQuadros((anterior) =>
        anterior.map((q) => (q.id === quadroEmEdicao.id ? { ...q, ...dados } : q))
      );
      return;
    }

    const novoQuadro = {
      id: Date.now(),
      ...dados
    };
    setQuadros((anterior) => [novoQuadro, ...anterior]);
  }

  function excluirQuadro(quadroId) {
    setQuadros((anterior) => anterior.filter((q) => q.id !== quadroId));
    setTarefas((anterior) => anterior.filter((t) => t.quadro_id !== quadroId));
  }

  function criarTarefa(quadroId, dados) {
    const novaTarefa = {
      _id: `tarefa-${Date.now()}`,
      quadro_id: quadroId,
      subtarefas: [],
      ...dados
    };
    setTarefas((anterior) => [novaTarefa, ...anterior]);
  }

  function editarTarefa(tarefaId, dados) {
    setTarefas((anterior) =>
      anterior.map((t) => (t._id === tarefaId ? { ...t, ...dados } : t))
    );
  }

  function alternarStatusTarefa(tarefaId, novoStatus) {
    setTarefas((anterior) =>
      anterior.map((t) => (t._id === tarefaId ? { ...t, status: novoStatus } : t))
    );
  }

  function excluirTarefa(tarefaId) {
    setTarefas((anterior) => anterior.filter((t) => t._id !== tarefaId));
  }

  function adicionarSubtarefa(tarefaId, titulo) {
    const novaSub = {
      _id: `sub-${Date.now()}`,
      titulo,
      concluida: false
    };

    setTarefas((anterior) =>
      anterior.map((t) =>
        t._id === tarefaId ? { ...t, subtarefas: [...(t.subtarefas || []), novaSub] } : t
      )
    );
  }

  function alternarSubtarefa(tarefaId, subtarefaId, concluida) {
    setTarefas((anterior) =>
      anterior.map((t) => {
        if (t._id !== tarefaId) return t;
        return {
          ...t,
          subtarefas: (t.subtarefas || []).map((s) =>
            s._id === subtarefaId ? { ...s, concluida } : s
          )
        };
      })
    );
  }

  function excluirSubtarefa(tarefaId, subtarefaId) {
    setTarefas((anterior) =>
      anterior.map((t) => {
        if (t._id !== tarefaId) return t;
        return {
          ...t,
          subtarefas: (t.subtarefas || []).filter((s) => s._id !== subtarefaId)
        };
      })
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={usuario ? <Navigate to="/quadros" replace /> : <Login aoEntrar={entrar} />}
        />
        <Route
          path="/cadastro"
          element={
            usuario ? <Navigate to="/quadros" replace /> : <Cadastro aoCadastrar={cadastrar} />
          }
        />

        <Route
          path="/quadros"
          element={
            <RotaProtegida usuario={usuario}>
              <Quadros
                usuario={usuario}
                quadros={quadros}
                aoAbrirNovoQuadro={abrirNovoQuadro}
                aoEditarQuadro={abrirEditarQuadro}
                aoExcluirQuadro={excluirQuadro}
                aoSair={sair}
              />
            </RotaProtegida>
          }
        />

        <Route
          path="/quadros/:id"
          element={
            <RotaProtegida usuario={usuario}>
              <DetalhesQuadro
                usuario={usuario}
                quadros={quadros}
                tarefas={tarefas}
                aoAbrirNovoQuadro={abrirNovoQuadro}
                aoCriarTarefa={criarTarefa}
                aoEditarTarefa={editarTarefa}
                aoAlternarStatusTarefa={alternarStatusTarefa}
                aoExcluirTarefa={excluirTarefa}
                aoAdicionarSubtarefa={adicionarSubtarefa}
                aoAlternarSubtarefa={alternarSubtarefa}
                aoExcluirSubtarefa={excluirSubtarefa}
                aoSair={sair}
              />
            </RotaProtegida>
          }
        />

        <Route
          path="*"
          element={<Navigate to={usuario ? '/quadros' : '/login'} replace />}
        />
      </Routes>

      <ModalQuadro
        aberto={modalQuadroAberto}
        quadroEmEdicao={quadroEmEdicao}
        aoFechar={() => setModalQuadroAberto(false)}
        aoSalvar={salvarQuadro}
      />
    </BrowserRouter>
  );
}
