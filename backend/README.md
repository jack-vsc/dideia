# dideias-api

API REST do **D+Ideias** para gestão de ideias de melhoria, construída com Node.js, TypeScript, Express e Knex.js (PostgreSQL).

## Subir com Docker Compose (recomendado)

Na **raiz do projeto** (um nível acima desta pasta):

```bash
docker compose up -d --build
```

Isso sobe o PostgreSQL (porta 5432) e a API (porta 3000). O container do backend executa as migrations automaticamente antes de iniciar o servidor. Para verificar:

```bash
curl http://localhost:3000/health
```

## Rodar localmente sem Docker

Pré-requisitos: Node.js 20+ e um PostgreSQL acessível (pode ser só o serviço `db` do compose: `docker compose up -d db`).

1. Instale as dependências:

```bash
npm install
```

2. Crie um arquivo `.env` (há um `.env.example` pronto para copiar):

| Variável      | Descrição                        | Padrão        |
| ------------- | -------------------------------- | ------------- |
| `PORT`        | Porta HTTP da API                | `3000`        |
| `NODE_ENV`    | `development`, `test`, etc.      | `development` |
| `DB_HOST`     | Host do PostgreSQL               | `localhost`   |
| `DB_PORT`     | Porta do PostgreSQL              | `5432`        |
| `DB_USER`     | Usuário do banco                 | `postgres`    |
| `DB_PASSWORD` | Senha do banco                   | `postgres`    |
| `DB_NAME`     | Nome do banco                    | `dideias`     |

3. Rode as migrations:

```bash
npm run migrate:latest
```

Outros comandos de migration: `npm run migrate:make -- nome_da_migration` (cria uma nova) e `npm run migrate:rollback` (desfaz o último batch).

4. Suba em modo de desenvolvimento (recompila a cada alteração):

```bash
npm run dev
```

Para rodar a versão compilada: `npm run build` seguido de `npm start`.

## Testes

Os testes usam um banco real e isolado (`dideias_test`), criado e migrado automaticamente antes da suíte — basta o PostgreSQL estar no ar (ex.: `docker compose up -d db`):

```bash
npm test
```

Também disponíveis: `npm run lint` (ESLint) e `npm run format` (Prettier).

## Endpoints

| Método | Rota                          | Descrição                                                                                  |
| ------ | ----------------------------- | ------------------------------------------------------------------------------------------ |
| GET    | `/health`                     | Health check da API.                                                                        |
| GET    | `/api/ideias`                 | Lista as ideias (id, autor, data de registro e status derivado: "Em avaliação" ou o resultado da classificação). |
| POST   | `/api/ideias`                 | Cria uma ideia. Campos obrigatórios: `re_autor`, `o_que_pode_ser_melhorado`, `como_e_feito_hoje`, `como_pode_ser_melhorado`, `qual_beneficio`. |
| GET    | `/api/ideias/:id`             | Detalhe completo da ideia, incluindo suas observações.                                      |
| PUT    | `/api/ideias/:id`             | Atualiza apenas os campos editáveis da ideia. Retorna 409 se já classificada.               |
| GET    | `/api/ideias/:id/observacoes` | Lista as observações da ideia.                                                              |
| POST   | `/api/ideias/:id/observacoes` | Registra uma observação (`observacao`, `re_responsavel_avaliacao`). Retorna 409 se a ideia já foi classificada. |
| GET    | `/api/ideias/:id/classificacao` | Dados da classificação, ou 404 se ainda não classificada.                                 |
| POST   | `/api/ideias/:id/classificacao` | Classifica a ideia (`resultado_classificacao`: `"Cancelada"` ou `"Implantada"`, `parecer`, `re_responsavel_classificacao`). Retorna 409 se já classificada. |

Erros seguem o formato `{ "error": "NomeDoErro", "message": "descrição" }` (erros de validação incluem também `issues` com o detalhe dos campos). A regra de negócio central — ideia classificada é imutável (bloqueia edição, novas observações e reclassificação) — é aplicada na camada de serviço e respondida com **409 Conflict**.
