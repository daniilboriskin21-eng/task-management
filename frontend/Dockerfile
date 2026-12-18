# --- Этап 1: Сборка Vite SPA ---
FROM node:22-slim AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# В production-сборке VITE_API_BASE_URL по умолчанию "/api/v1" (через Nginx proxy)
RUN npm run build

# --- Этап 2: Раздача статики через Nginx ---
FROM nginx:1.27-alpine AS runner

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]