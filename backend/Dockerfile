# Etapa de build: compila o TypeScript (inclui migrations em dist/migrations)
FROM node:22-alpine AS build
WORKDIR /app

# Alterações em package.json / package-lock.json invalidam esta camada
# e forçam `npm ci` a puxar dependências novas no `docker compose up --build`.
COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Etapa de dependências: somente as de produção
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Runtime enxuto: só dist + node_modules de produção
FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
EXPOSE 3000

# Migrations Knex (ordenadas pelo timestamp do nome do arquivo) rodam sempre
# antes do servidor:
#   create_ideias → create_observacoes → create_usuarios →
#   add_usuarios_fk_to_re_columns → add_nome_to_usuarios →
#   alter_data_observacao_classificacao_to_timestamptz
# Se o volume do Postgres ficou com schema antigo e as migrations falharem,
# resetar com: docker compose down -v && docker compose up --build
CMD ["sh", "-c", "node dist/scripts/migrate.js && node dist/server.js"]
