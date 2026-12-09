# Gerenciador de Tarefas Pessoais (Arquitetura Híbrida: SQL + MongoDB)

Aplicação web simples para gerenciamento de tarefas pessoais desenvolvida para demonstrar a integração prática entre um **banco de dados relacional (SQLite)** e um **banco de dados não relacional (MongoDB)**.

## Arquitetura Híbrida

- **Banco Relacional (SQLite — `node:sqlite`)**: armazena dados estruturados e relacionais — usuários (`usuarios`), hash de senha, autenticação via JWT e metadados das tarefas principais (`tarefas`: `id`, `titulo`, `prioridade`, `concluida`, `usuario_id`).
- **Banco Não Relacional (MongoDB — `mongoose`)**: armazena detalhes flexíveis (`observacoes`) e a **árvore aninhada de subtarefas** (`subtarefas`) na coleção `detalhes_tarefas`, vinculados ao ID da tarefa principal do SQLite através do campo `tarefaSqlId`.

## Estrutura de Pastas

```text
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── config/        # Conexão SQLite (SQL), MongoDB e variáveis de ambiente
│   │   ├── controladores/ # Regras de negócio e integração híbrida
│   │   ├── middlewares/   # Verificação de token JWT
│   │   ├── modelos/       # Consultas SQL e Schema/árvore do MongoDB
│   │   └── rotas/         # Endpoints /api/autenticacao e /api/tarefas
│   └── tests/             # Testes automatizados de integração
└── frontend/
    ├── index.html         # Importação da fonte Roboto (Google Fonts)
    ├── package.json
    └── src/
        ├── componentes/   # Cabeçalho, formulário, filtros, cartões e árvore recursiva
        ├── estilos/       # CSS puro (estilo minimalista e flat)
        ├── paginas/       # Apenas 2 telas: /login e /tasks
        └── servicos/      # Cliente HTTP da API com JWT
```

## Pré-requisitos

- **Node.js** 22+ (testado no Node.js 26, utilizando o módulo nativo `node:sqlite`)
- **MongoDB** em execução local (`mongodb://127.0.0.1:27017`), uma URI do **MongoDB Atlas**, ou o modo local embutido (`npm run dev:local`)

## Como Instalar e Rodar

### 1. Configurar e iniciar o Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

> **Observação:** No arquivo `backend/.env`, ajuste `MONGODB_URI` com a sua URI do MongoDB local ou MongoDB Atlas. Caso prefira rodar sem instalar o MongoDB ou sem acesso ao Atlas, utilize `npm run dev:local` (ou defina `MONGODB_LOCAL=true` no `.env`): o backend sobe uma instância local embutida persistindo os dados em `backend/data/mongodb` (também usada como fallback automático em desenvolvimento se `MONGODB_URI` falhar). O arquivo SQLite será criado automaticamente em `backend/data/database.sqlite`.

### 2. Instalar e iniciar o Frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

### 3. Acessar a aplicação

Abra no navegador:

- `http://localhost:5173` (redireciona para `/login` e, após autenticar, para `/tasks`)

## Rodar Testes do Backend

Os testes de integração verificam o fluxo completo entre SQLite e MongoDB:

```bash
cd backend
npm test
```
# Treffor
