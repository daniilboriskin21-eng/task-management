# Task Management Platform (Linear / Trello Clone)

Полноценный fullstack-сервис управления задачами с упором на производительность, оптимистичный интерфейс (**Optimistic UI**), **Drag-and-Drop** на базе **Lexorank** и строгую типизацию от базы данных до UI.

---

## ✨ Возможности

- **Аутентификация и безопасность:** регистрация/вход, пароли на `argon2`, JWT в `HttpOnly` + `SameSite=Lax` куках, RBAC (`owner` / `admin` / `member`) и изоляция воркспейсов.
- **Иерархия данных:** Workspaces → Projects → Boards → Columns → Tasks (с автосозданием `Main Board` и 3 колонок при создании проекта).
- **Канбан-доска и список:** переключение **Доска ↔ Список** без повторных запросов, группировка за `O(N)`, строковый порядок **Lexorank**.
- **Drag-and-Drop и Optimistic UI:** `@atlaskit/pragmatic-drag-and-drop` + drop-индикаторы + мгновенная перестановка в кэше TanStack Query с откатом и Toast-уведомлением (`sonner`) при ошибке.
- **Фильтрация через URL:** поиск и мультивыбор приоритетов сохраняются в `useSearchParams` (`?search=&priority=&view=list`), работают после `F5` и передаются по ссылке.
- **Управление задачами:** создание из топбара/колонки, модалка деталей с инлайн-редактированием заголовка, сменой статуса/приоритета/дедлайна и двухшаговым удалением.
- **Горячие клавиши в стиле Linear:** `C` (работает в EN и RU раскладке) — новая задача, `/` — фокус на поиск, `Esc` — закрыть окно / снять фокус / сбросить фильтры.
- **Тесты и деплой:** сквозной E2E-тест на **Playwright** и готовая multi-stage **Docker + Nginx** сборка.

---

## 🛠️ Технологический стек

- **Frontend:** React 19, TypeScript (Strict), Vite, Tailwind CSS, shadcn/ui + Radix UI, TanStack Query v5, Zustand, React Router, React Hook Form + Zod, `@atlaskit/pragmatic-drag-and-drop`, `sonner`.
- **Backend:** Node.js, Fastify 5, TypeScript, PostgreSQL 16, Drizzle ORM, Zod, Argon2, `@fastify/jwt`, `@fastify/cookie`, `@fastify/cors`.
- **QA & DevOps:** Playwright E2E, Docker Compose, multi-stage Dockerfile, Nginx reverse proxy.

---

## 📁 Структура проекта

```text
task-management/
├── backend/                  # Fastify API, Drizzle ORM, миграции, seed, Dockerfile
├── frontend/                 # React 19 SPA (FSD-архитектура), E2E Playwright, Nginx
├── docker-compose.yml        # Локальная PostgreSQL 16 (порт 5435)
├── docker-compose.prod.yml   # Продакшн-стек: PostgreSQL + Backend + Nginx Frontend
├── ARCHITECTURE.md           # Архитектура, схема БД, Lexorank, REST API
└── DEVELOPMENT_PLAN.md       # Дорожная карта разработки
```

---

## 🚀 Локальный запуск

### 1. Подготовка переменных окружения
Создай `backend/.env` на основе `backend/.env.example`:
```env
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgrespassword@localhost:5435/task_management
JWT_SECRET=super-secret-jwt-key-min-32-chars-long
CORS_ORIGIN=http://localhost:5173
```

### 2. Запуск базы данных и миграций
Из корня репозитория:
```bash
docker compose up -d
```

В папке `backend/`:
```bash
npm install
npm run db:migrate
npm run db:seed
```

### 3. Запуск сервера и клиента (в двух терминалах)
- **Backend (`backend/`):**
  ```bash
  npm run dev
  ```
- **Frontend (`frontend/`):**
  ```bash
  npm install
  npm run dev
  ```

Приложение откроется на `http://localhost:5173`.

### Демо-аккаунт (после `npm run db:seed`)
- **Email:** `demo@example.com`
- **Пароль:** `demo12345`

---

## 🧪 Тестирование и проверки

При запущенных PostgreSQL, backend и frontend выполни в папке `frontend/`:
```bash
npm run lint        # ESLint + React 19 Compiler
npm run build       # tsc -b && vite build
npm run test:e2e    # Playwright: логин -> создание -> DnD -> reload -> удаление
```

---

## 🚢 Production Docker

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

Nginx поднимется на порту `80`, раздаст React SPA с fallback на `index.html` и проксирует `/api/` напрямую на контейнер `backend:3000` (same-origin, без CORS). База PostgreSQL изолирована внутри внутренней сети Docker.

---

## 📚 Документация

- 🏛️ **[ARCHITECTURE.md](./ARCHITECTURE.md)** — схема БД, индексы, Lexorank, REST-контракты и модель безопасности.
- 🗺️ **[DEVELOPMENT_PLAN.md](./DEVELOPMENT_PLAN.md)** — пошаговая дорожная карта по всем трекам.
