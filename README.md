# Task Management Platform (Linear / Trello Clone)

Современный сервис управления задачами с упором на производительность, оптимистичные интерфейсы (Optimistic UI) и масштабируемую реляционную архитектуру.

---

## 📚 Документация проекта

Проект спроектирован по модульному принципу с разделением на независимые треки разработки:

1. 🏛️ **[ARCHITECTURE.md](./ARCHITECTURE.md)** — Единый источник правды по архитектуре системы:
   - Обоснование технологического стека (React 19, Fastify, Drizzle ORM, Pragmatic DnD, PostgreSQL).
   - Схема базы данных с типами, связями, внешними ключами и составными индексами.
   - Математика и реализация строкового позиционирования **Lexorank (Fractional Indexing)**.
   - REST API спецификация с контрактами запросов/ответов.
   - Модель безопасности, аутентификация в HttpOnly-куках и RBAC.

2. 🗺️ **[DEVELOPMENT_PLAN.md](./DEVELOPMENT_PLAN.md)** — Пошаговая дорожная карта по этапам реализации:
   - **Трек 1: Backend Roadmap (Этапы B1 – B5)** — инфраструктура, база данных, аутентификация, сервисы досок и задач.
   - **Трек 2: Frontend Roadmap (Этапы F1 – F5)** — дизайн-система, авторизация, канбан-доска, Pragmatic DnD, Optimistic UI и URL-фильтры.
   - **Трек 3: Integration & Deployment (Этап 6)** — E2E-тесты, Docker multi-stage сборка и production-деплой.

---

## 🛠️ Целевой технологический стек

- **Frontend:** React 19, TypeScript (Strict), Vite, Tailwind CSS, shadcn/ui, TanStack Query v5, Zustand, `@atlaskit/pragmatic-drag-and-drop`.
- **Backend:** Node.js, Fastify, TypeScript, PostgreSQL 16+, Drizzle ORM, Zod, Argon2, JWT (HttpOnly Cookie).
- **DevOps:** Docker Compose, Nginx/Caddy, GitHub Actions / Playwright.
