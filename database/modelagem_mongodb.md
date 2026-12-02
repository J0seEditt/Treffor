# Modelagem do Banco Não Relacional (MongoDB) — Treffor

## Banco de dados
- **Nome sugerido:** `treffor_db`

## Estratégia de Modelagem
As tarefas e subtarefas utilizam o padrão de **documentos embutidos (Embedded Documents)**. Em vez de separar `tarefas` e `subtarefas` em duas coleções distintas, cada documento da coleção `tarefas` armazena um array `subtarefas`.

Isso simplifica o carregamento do quadro Kanban: com uma única consulta por `quadro_id`, o backend já obtém todas as tarefas e suas respectivas subtarefas.

---

## Coleção: `tarefas`

### Estrutura dos campos

| Campo | Tipo (BSON / JS) | Obrigatório | Padrão / Regras | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Sim (automático) | Gerado pelo MongoDB | Identificador único da tarefa |
| `titulo` | `String` | Sim | Mín. 1, máx. 120 caracteres | Título ou assunto da tarefa |
| `descricao` | `String` | Não | `""` | Detalhes ou anotações da tarefa |
| `data_prevista` | `Date` ou `null` | Não | `null` | Data de conclusão prevista (prazo) |
| `prioridade` | `String` | Sim | `'baixa'`, `'media'`, `'alta'` (padrão `'media'`) | Nível de prioridade para destaque visual |
| `status` | `String` | Sim | `'pendente'`, `'concluida'` (padrão `'pendente'`) | Define em qual coluna Kanban a tarefa aparece |
| `quadro_id` | `Number` (Int) | Sim | Referência lógica a `quadros.id` (MySQL) | Quadro ao qual a tarefa pertence |
| `usuario_id` | `Number` (Int) | Sim | Referência lógica a `usuarios.id` (MySQL) | Dono da tarefa (garante isolamento por usuário) |
| `subtarefas` | `Array<Subtarefa>` | Não | `[]` | Lista de subtarefas embutidas |
| `criado_em` | `Date` | Sim (automático) | Timestamp de criação | Data de criação do documento |
| `atualizado_em` | `Date` | Sim (automático) | Timestamp de atualização | Última modificação no documento |

### Subdocumento: `Subtarefa` (item do array `subtarefas`)

| Campo | Tipo | Obrigatório | Padrão | Descrição |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Sim (automático) | Gerado pelo Mongoose/MongoDB | Identificador único da subtarefa |
| `titulo` | `String` | Sim | Máx. 120 caracteres | Descrição curta da subtarefa |
| `concluida` | `Boolean` | Sim | `false` | Status individual de conclusão |

---

## Índices recomendados

```js
// Acelera a busca das tarefas de um quadro específico pertencente ao usuário
db.tarefas.createIndex({ usuario_id: 1, quadro_id: 1 });
```

---

## Exemplo de documento JSON na coleção `tarefas`

```json
{
  "_id": "6747a1b2c3d4e5f60718293a",
  "titulo": "Estudar integração React + API REST",
  "descricao": "Revisar uso de Fetch API e tratamento de erros no login.",
  "data_prevista": "2026-12-05T00:00:00.000Z",
  "prioridade": "alta",
  "status": "pendente",
  "quadro_id": 1,
  "usuario_id": 1,
  "subtarefas": [
    {
      "_id": "6747a1b2c3d4e5f60718293b",
      "titulo": "Criar serviço api.js",
      "concluida": true
    },
    {
      "_id": "6747a1b2c3d4e5f60718293c",
      "titulo": "Testar envio do token Bearer",
      "concluida": false
    }
  ],
  "criado_em": "2026-11-27T20:30:00.000Z",
  "atualizado_em": "2026-11-27T20:30:00.000Z"
}
```
