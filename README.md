# D+Ideias

Sistema web para registro, acompanhamento, observação e classificação de ideias de melhoria.

## Visão geral

O projeto permite:

- cadastrar ideias (`re_autor`, o que melhorar, como é feito hoje, como melhorar, benefício);
- listar e detalhar ideias (identificador sequencial = `id`, exibido como **Ideia {id}**);
- registrar observações enquanto a ideia está em avaliação;
- classificar a ideia como **Cancelada** ou **Implantada**.

**Regra de negócio central:** quando `resultado_classificacao` não é nulo, a ideia fica imutável — o backend bloqueia update, novas observações e reclassificação (HTTP 409). A UI reflete a mesma trava.

### Nomenclatura

| Nome | Significado |
|------|-------------|
| **D+Ideias** / **dideias** | Marca do projeto e nome do banco PostgreSQL |
| **dideias-api** / **dideias-web** | Pacotes backend e frontend |
| **ideias** / **observacoes** | Tabelas e recurso REST `/api/ideias` (domínio de negócio) |

### Stack

| Camada | Tecnologias |
|--------|-------------|
| Backend | Node.js, TypeScript, Express, Knex.js, Zod, Winston, Jest |
| Frontend | Angular, NgRx, PrimeNG, Tailwind CSS, Vitest |
| Banco | PostgreSQL 16 |
| Infra | Docker + Docker Compose (db, backend, frontend/nginx) |

## Arquitetura

```
                    ┌─────────────────────┐
                    │   Browser (usuário) │
                    └──────────┬──────────┘
                               │
              docker:4200 / ng serve:4200
                               │
                    ┌──────────▼──────────┐
                    │  dideias-web        │
                    │  Angular + NgRx     │
                    │  (nginx em prod)    │
                    └──────────┬──────────┘
                               │  /api  (proxy nginx → backend)
                               │  ou http://localhost:3000/api (dev)
                    ┌──────────▼──────────┐
                    │  dideias-api        │
                    │  Express + serviços │
                    │  Swagger /api-docs  │
                    └──────────┬──────────┘
                               │  Knex
                    ┌──────────▼──────────┐
                    │  PostgreSQL         │
                    │  DB: dideias        │
                    │  tabelas: usuarios, │
                    │  ideias,            │
                    │  observacoes        │
                    └─────────────────────┘
```

Estrutura do repositório:

```
caio-proj/
├── schema.sql           # SQL entregável (CREATE TABLE)
├── docker-compose.yml   # db + backend + frontend
├── backend/             # dideias-api
└── dideias-web/         # frontend Angular
```

## Subir tudo com Docker

Pré-requisito: [Docker Desktop](https://www.docker.com/products/docker-desktop/) (ou Docker Engine + Compose).

### Rebuild limpo (recomendado após mudanças de schema)

Se você já rodou o projeto antes, o volume `db_data` pode conter um schema antigo
(ex.: sem coluna `usuarios.nome`, ou `data_observacao`/`data_classificacao` ainda como `DATE`).
Nesses casos o Knex pode falhar ou o app fica inconsistente.

**Sempre que for reconstruir após alterações de migrations**, apague o volume e suba de novo:

```bash
docker compose down -v
docker compose up --build
```

O `-v` remove o volume nomeado `db_data`. Na próxima subida o Postgres inicia vazio e o
backend aplica **todas** as migrations na ordem correta.

Na raiz do repositório (primeira vez, ou volume já limpo):

```bash
docker compose up --build
```

O `--build` reconstrói as imagens a partir dos `Dockerfile`s. Como ambos copiam `package.json` + `package-lock.json` **antes** do `npm ci`, qualquer nova dependência (ex.: `ngx-mask` no frontend) passa a ser instalada na imagem sem precisar de cache bust manual.

Isso sobe os três serviços:

| Serviço | URL / porta | Observação |
|---------|-------------|------------|
| Frontend | http://localhost:4200 | Nginx serve o Angular e faz proxy de `/api` |
| Backend | http://localhost:3000 | API + Swagger em http://localhost:3000/api-docs |
| Banco | localhost:5432 | `postgres` / `postgres`, database `dideias` |

**Ordem de dependência e migrations:**

1. `db` fica healthy (`pg_isready`);
2. `backend` sobe e executa `node dist/scripts/migrate.js` **antes** do servidor — as migrations Knex rodam na ordem dos timestamps do nome do arquivo:

   1. `create_ideias`
   2. `create_observacoes`
   3. `create_usuarios`
   4. `add_usuarios_fk_to_re_columns`
   5. `add_nome_to_usuarios` (`usuarios.nome` NOT NULL)
   6. `alter_data_observacao_classificacao_to_timestamptz` (`data_observacao` e `data_classificacao` → `TIMESTAMPTZ`)

3. com o backend healthy, sobe o `frontend`.

Para rodar em segundo plano:

```bash
docker compose up --build -d
```

Parar (**mantém** o volume do Postgres):

```bash
docker compose down
```

### Resetar o banco (volume antigo / migration falhando)

Se o volume `db_data` já existir de uma execução anterior com schema diferente — por exemplo:

- banco criado só com `schema.sql` antigo;
- migrations parcialmente aplicadas;
- falta a coluna `nome` em `usuarios`;
- datas ainda como `DATE` em vez de `TIMESTAMPTZ`;

o Knex pode falhar ao tentar alterar tabelas ou o app pode comportar-se de forma inesperada.

Nesse caso, **apague o volume** e suba de novo limpo:

```bash
docker compose down -v
docker compose up --build
```

> Em desenvolvimento incremental, se o volume só estiver “atrasado” em relação ao código (faltando migrations novas) e o histórico em `knex_migrations` estiver íntegro, basta `docker compose up --build` — o backend aplica só as migrations pendentes. Use `down -v` quando houver divergência, erro de migration ou dúvida sobre o estado do banco.

## Conectar ao banco e visualizar os dados

Com o serviço `db` no ar (`docker compose up db -d` ou o compose completo), o PostgreSQL fica acessível em:

| Parâmetro | Valor |
|-----------|--------|
| Host | `localhost` |
| Porta | `5432` |
| Database | `dideias` |
| Usuário | `postgres` |
| Senha | `postgres` |
| Driver | PostgreSQL |

Tabelas principais: `usuarios`, `ideias`, `observacoes` (e `knex_migrations` / `knex_migrations_lock` após as migrations do backend).

### Passo a passo no DBeaver

1. Instale o [DBeaver Community](https://dbeaver.io/download/) se ainda não tiver.
2. Abra o DBeaver → **Database** → **New Database Connection** (ou o ícone de plugue com `+`).
3. Escolha **PostgreSQL** → **Next**.
4. Preencha:
   - **Host:** `localhost`
   - **Port:** `5432`
   - **Database:** `dideias`
   - **Username:** `postgres`
   - **Password:** `postgres`  
   Marque **Save password** se quiser.
5. Clique em **Test Connection**. Na primeira vez o DBeaver pode pedir para baixar o driver PostgreSQL — aceite e teste de novo até aparecer *Connected*.
6. **Finish** para salvar a conexão.
7. No painel esquerdo (Database Navigator), expanda:  
   `dideias` → **Schemas** → **public** → **Tables**.
8. Clique com o botão direito em `usuarios`, `ideias` ou `observacoes` → **View Data** (ou **Open Data**) para ver as linhas.
9. Para rodar SQL à mão: botão direito na conexão → **SQL Editor** → **New SQL Script**, por exemplo:

```sql
SELECT re, nome, created_at FROM usuarios ORDER BY re;

SELECT id, re_autor, data_registro, data_classificacao, resultado_classificacao
FROM ideias
ORDER BY id;
```

Para aplicar o schema “puro” (sem Knex), use o arquivo da raiz:

```sql
-- No SQL Editor do DBeaver, com a conexão dideias selecionada:
-- File → Open SQL script → schema.sql → Execute (Ctrl+Enter / Alt+X)
```

> Se a conexão falhar: confira se o container está healthy (`docker compose ps`) e se nada mais está ocupando a porta `5432`.

### Alternativa: pgAdmin

O [pgAdmin](https://www.pgadmin.org/) também funciona com os mesmos dados. Em **Add New Server** → aba **Connection**: Host `localhost`, Port `5432`, Maintenance database `dideias`, Username `postgres`, Password `postgres`. Depois expanda **Databases** → `dideias` → **Schemas** → **public** → **Tables** e use **View/Edit Data** → **All Rows**.

## Desenvolvimento local (sem Docker completo)

### 1. Banco de dados

Com Docker só para o Postgres:

```bash
docker compose up db -d
```

Ou use um PostgreSQL local com database `dideias` e as credenciais do `backend/.env.example`.

### 2. Backend (`backend/`)

```bash
cd backend
cp .env.example .env   # se ainda não existir
npm install
npm run migrate:latest
npm run dev
```

API em http://localhost:3000  
Swagger: http://localhost:3000/api-docs  
Health: http://localhost:3000/health

### 3. Frontend (`dideias-web/`)

```bash
cd dideias-web
npm install
npm start
```

App em http://localhost:4200  
Em desenvolvimento, a API é `http://localhost:3000/api` (`environment.ts`).

## Testes

### Backend

```bash
cd backend
npm test
```

Jest + Supertest (serviço e rotas), com banco de testes isolado (`NODE_ENV=test`).

### Frontend

```bash
cd dideias-web
npx ng test --watch=false
```

Testes unitários dos componentes (listagem, detalhe, formulários, diálogos) com Store mockado.  
O projeto Angular 21 usa Vitest via `@angular/build:unit-test` (API no estilo Jasmine).

## Entregáveis

Conforme o enunciado:

| Entregável | Onde está |
|------------|-----------|
| **SQL** | [`schema.sql`](./schema.sql) — `CREATE TABLE` de `usuarios`, `ideias` e `observacoes` (constraints + FKs de RE), executável com `psql` sem Knex |
| **Backend** | [`backend/`](./backend/) (`dideias-api`) — API REST TypeScript (usuários/RE, CRUD ideias, observações, classificação, regra de imutabilidade, logs, Swagger) |
| **Frontend** | [`dideias-web/`](./dideias-web/) — Angular + NgRx + PrimeNG (listagem, detalhe, criar/editar, seletor de RE, observações, classificação) |
| **Instruções** | Este [`README.md`](./README.md) — visão geral, arquitetura, Docker, modo dev e testes |

### Endpoints principais da API

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/usuarios` | Lista usuários (`re`, `nome`) |
| POST | `/api/usuarios` | Cadastra usuário (`{ "re": "RE000123", "nome": "Maria Silva" }`) |
| GET | `/api/ideias` | Lista (com status derivado) |
| GET | `/api/ideias/:id` | Detalhe + observações + nomes dos REs (`*_nome`) |
| POST | `/api/ideias` | Cria ideia (`re_autor` deve existir em `usuarios`) |
| PUT | `/api/ideias/:id` | Atualiza campos editáveis (409 se classificada) |
| GET/POST | `/api/ideias/:id/observacoes` | Lista / registra observação (`data_observacao` definida pelo servidor) |
| GET/POST | `/api/ideias/:id/classificacao` | Consulta / classifica (`data_classificacao` definida pelo servidor) |

Documentação interativa: http://localhost:3000/api-docs
