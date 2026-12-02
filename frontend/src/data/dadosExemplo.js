export const usuarioExemplo = {
  id: 1,
  nome: 'Estudante ADS',
  email: 'estudante@treffor.com'
};

export const quadrosExemplo = [
  {
    id: 1,
    titulo: 'Faculdade — Web 2',
    descricao: 'Entregas, provas e atividades do projeto final Treffor.',
    cor: '#0f766e'
  },
  {
    id: 2,
    titulo: 'Rotina Pessoal',
    descricao: 'Compromissos da semana e lembretes rápidos.',
    cor: '#2563eb'
  }
];

export const tarefasExemplo = [
  {
    _id: 'exemplo-1',
    titulo: 'Finalizar layout Kanban em React',
    descricao: 'Organizar colunas Pendentes e Concluídas com destaque de prioridade.',
    data_prevista: '2026-12-08T12:00:00.000Z',
    prioridade: 'alta',
    status: 'pendente',
    quadro_id: 1,
    subtarefas: [
      { _id: 'sub-1', titulo: 'Criar componente CartaoTarefa', concluida: true },
      { _id: 'sub-2', titulo: 'Testar responsividade no celular', concluida: false }
    ]
  },
  {
    _id: 'exemplo-2',
    titulo: 'Revisar documentação da API REST',
    descricao: 'Conferir rotas de quadros, tarefas e subtarefas.',
    data_prevista: '2026-12-12T12:00:00.000Z',
    prioridade: 'media',
    status: 'pendente',
    quadro_id: 1,
    subtarefas: []
  },
  {
    _id: 'exemplo-3',
    titulo: 'Modelagem MySQL e MongoDB',
    descricao: 'Script SQL criado e coleção tarefas documentada.',
    data_prevista: '2026-11-30T12:00:00.000Z',
    prioridade: 'baixa',
    status: 'concluida',
    quadro_id: 1,
    subtarefas: [
      { _id: 'sub-3', titulo: 'Criar tabelas usuarios e quadros', concluida: true }
    ]
  },
  {
    _id: 'exemplo-4',
    titulo: 'Agendar consulta médica',
    descricao: 'Ligar no início da tarde para confirmar horário.',
    data_prevista: '2026-12-04T12:00:00.000Z',
    prioridade: 'media',
    status: 'pendente',
    quadro_id: 2,
    subtarefas: []
  }
];
