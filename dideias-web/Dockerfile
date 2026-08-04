# Etapa de build: compila o Angular (produção, com environment.prod.ts)
FROM node:22-alpine AS build
WORKDIR /app

# Alterações em package.json / package-lock.json (ex.: ngx-mask) invalidam
# esta camada e forçam reinstalar deps no `docker compose up --build`.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build -- --configuration=production

# Runtime: nginx serve os estáticos e faz proxy de /api para o backend
FROM nginx:1.27-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/dideias-web/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
