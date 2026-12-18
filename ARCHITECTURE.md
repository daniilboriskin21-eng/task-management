# Архитектурная спецификация: Task Management Service (Linear/Trello Clone)

> **Статус документа:** Утверждено  
> **Роль документа:** Единый источник правды (Single Source of Truth) по архитектуре, схеме данных и API-контрактам для бэкенд- и фронтенд-разработки.

---

## 1. Технологический стек и обоснование решений

| Слой | Технология | Обоснование выбора |
| :--- | :--- | :--- |
| **Frontend Framework** | **React 19, TypeScript (Strict)** | Актуальная версия React, Server Actions / `useActionState` (при необходимости), строгая типизация без `any`. |
| **Bundler & Tooling** | **Vite, Tailwind CSS, shadcn/ui** | Мгновенный HMR, быстрая сборка, доступные и кастомизируемые headless-компоненты на базе Radix UI. |
| **Server State** | **TanStack Query v5** | Управление серверным кэшем, фоновая ревалидация, сложная логика Optimistic UI и отката мутаций при ошибках. |
| **Client UI State** | **Zustand** | Легковесный клиентский стор для чистого UI-состояния (сайдбар, фильтры-черновики, модалки, активные режимы). |
| **Drag and Drop** | **@atlaskit/pragmatic-drag-and-drop** | Библиотека от Atlassian (Trello/Jira). Headless, нативный HTML5 DnD, нулевой оверхед на рендер, идеальная производительность для списков задач. |
| **Backend Framework** | **Node.js, Fastify, TypeScript** | Асинхронный движок, минимальный оверхед, строгая валидация схем на входе через Zod (`fastify-type-provider-zod`). |
| **ORM & Database** | **PostgreSQL, Drizzle ORM** | Реляционная целостность, поддержка ACID. Drizzle — чистый SQL-like синтаксис, нулевой runtime-оверхед, мгновенная генерация типов. |
| **Validation** | **Zod** | Единые схемы валидации для API-запросов и ответов, возможность шарить типы между клиентом и сервером. |
| **Auth & Security** | **JWT в HttpOnly Cookie, Argon2** | Безопасное хранение токенов с защитой от XSS/CSRF (`SameSite=Lax`, `Secure`). Хеширование паролей современным алгоритмом Argon2id. |

---

## 2. Архитектура системы

### 2.1. Концептуальная диаграмма взаимодействия

```mermaid
flowchart TD
    User([Пользователь]) -->|Взаимодействие / Drag-and-Drop| WebApp[React 19 SPA]
    
    subgraph Frontend [Frontend Client]
        WebApp --> Zustand[Zustand: UI State & Modals]
        WebApp --> URLState[URL SearchParams: Фильтры & Поиск]
        WebApp --> TQ[TanStack Query: Server Cache & Optimistic UI]
        WebApp --> DnD[Pragmatic DnD: Sensor & Lexorank Generator]
    end

    TQ -->|HTTP REST / HttpOnly Cookie| FastifyApp[Fastify Server]

    subgraph Backend [Backend API Service]
        FastifyApp --> ZodGuard[Zod Validation Layer]
        ZodGuard --> AuthGuard[Auth & RBAC Middleware]
        AuthGuard --> Services[Domain Services: Task, Board, Workspace]
        Services --> LexoService[Lexorank Calculation Engine]
        Services --> Drizzle[Drizzle ORM]
    end

    Drizzle -->|SQL Queries / Migrations| Postgres[(PostgreSQL DB)]
```

### 2.2. Архитектура Frontend (Feature-Driven / Модульная)
Структура клиентского приложения строится по принципу изоляции фичей и слоёв:

```
frontend/src/
├── app/                  # Инициализация приложения, провайдеры (QueryClient, Theme, Router)
├── shared/               # Переиспользуемый инфраструктурный код
│   ├── api/              # HTTP-клиент (Fetch/Ky/Axios с interceptors и обработкой 401)
│   ├── ui/               # Базовые UI-компоненты (shadcn/ui: Button, Dialog, Input, Dropdown)
│   ├── lib/              # Утилиты (расчёт Lexorank, date-fns, cn)
│   └── types/            # Общие интерфейсы (ApiResponse, Pagination)
├── entities/             # Бизнес-сущности (без привязки к конкретным сценариям)
│   ├── user/             # Типы пользователя, Аватарка, хук профиля
│   ├── workspace/        # Карточка воркспейса, селектор
│   ├── project/          # Метаданные проекта
│   └── task/             # Карточка задачи, бейджи приоритета/тегов
└── features/             # Специфические сценарии взаимодействия
    ├── auth/             # Вход, регистрация, выход, guards маршрутов
    ├── task-dnd/         # Pragmatic DnD адаптеры, drop-индикаторы, расчёт позиции
    ├── task-filters/     # Фильтрация задач, синхронизация с URL (?search=&priority=)
    ├── task-details/     # Drawer / Модалка задачи с Markdown-редактором
    └── board-kanban/     # Виджет Канбан-доски (колонки + карточки + виртуализация)
```

### 2.3. Архитектура Backend (Слоистый монолит)

```
backend/src/
├── app.ts                # Сборка Fastify-инстанса, регистрация плагинов
├── server.ts             # Точка входа, запуск слушателя порта
├── config/               # Переменные окружения с Zod-валидацией
├── db/                   # Drizzle ORM: схемы, миграции, seeds, connection pool
│   ├── schema/           # Описание таблиц и relations
│   └── index.ts          # Экспорт типизированного db клиента
├── common/               # Middleware аутентификации, обработчик ошибок, логгер Pino
└── modules/              # Изолированные бизнес-модули
    ├── auth/             # auth.routes.ts, auth.service.ts, auth.schema.ts
    ├── workspaces/       # CRUD воркспейсов, управление участниками и ролями
    ├── projects/         # Управление проектами и генерация префиксов (KEY)
    ├── boards/           # Доски и колонки, изменение структуры
    └── tasks/            # CRUD задач, Lexorank-перемещение, фильтрация
```

---

## 3. Реляционная схема базы данных (PostgreSQL)

### 3.1. Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ WORKSPACE_MEMBERS : "состоит в"
    WORKSPACES ||--|{ WORKSPACE_MEMBERS : "включает"
    WORKSPACES ||--o{ PROJECTS : "содержит"
    PROJECTS ||--o{ BOARDS : "имеет"
    BOARDS ||--|{ COLUMNS : "состоит из"
    COLUMNS ||--o{ TASKS : "хранит"
    PROJECTS ||--o{ TASKS : "принадлежит"
    USERS ||--o{ TASKS : "создал / назначен"
    WORKSPACES ||--o{ TAGS : "определяет"
    TASKS ||--o{ TASK_TAGS : "размечена"
    TAGS ||--o{ TASK_TAGS : "привязана"

    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar name
        text avatar_url
        timestamptz created_at
        timestamptz updated_at
    }

    WORKSPACES {
        uuid id PK
        varchar name
        varchar slug UK
        uuid owner_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    WORKSPACE_MEMBERS {
        uuid id PK
        uuid workspace_id FK
        uuid user_id FK
        enum role "owner | admin | member"
        timestamptz created_at
    }

    PROJECTS {
        uuid id PK
        uuid workspace_id FK
        varchar name
        varchar key "например ENG, TASK"
        timestamptz created_at
        timestamptz updated_at
    }

    BOARDS {
        uuid id PK
        uuid project_id FK
        varchar name
        timestamptz created_at
        timestamptz updated_at
    }

    COLUMNS {
        uuid id PK
        uuid board_id FK
        varchar name
        varchar position "Lexorank"
        timestamptz created_at
    }

    TASKS {
        uuid id PK
        uuid project_id FK
        uuid column_id FK
        integer number "инкремент внутри проекта"
        varchar title
        text description
        enum priority "none | low | medium | high | urgent"
        varchar position "Lexorank внутри колонки"
        timestamptz due_date
        uuid assignee_id FK
        uuid creator_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    TAGS {
        uuid id PK
        uuid workspace_id FK
        varchar name
        varchar color
    }

    TASK_TAGS {
        uuid task_id PK,FK
        uuid tag_id PK,FK
    }
```

### 3.2. Детальная спецификация таблиц и индексов

#### 1. Enum-типы
```sql
CREATE TYPE workspace_role AS ENUM ('owner', 'admin', 'member');
CREATE TYPE task_priority AS ENUM ('none', 'low', 'medium', 'high', 'urgent');
```

#### 2. Индексы для обеспечения производительности
- `CREATE INDEX idx_tasks_column_position ON tasks(column_id, position ASC);`  
  *Критично для Канбана:* выборка задач конкретной колонки с мгновенной сортировкой по позиции.
- `CREATE INDEX idx_tasks_project_filters ON tasks(project_id, priority, due_date);`  
  Ускоряет фильтрацию задач внутри проекта.
- `CREATE INDEX idx_workspace_members_user ON workspace_members(user_id);`  
  Быстрый поиск доступных воркспейсов для авторизованного пользователя.
- `CREATE UNIQUE INDEX uq_workspace_slug ON workspaces(slug);`
- `CREATE UNIQUE INDEX uq_project_workspace_key ON projects(workspace_id, key);`
- `CREATE UNIQUE INDEX uq_workspace_member ON workspace_members(workspace_id, user_id);`

---

## 4. Алгоритм позиционирования: Lexorank (Fractional Indexing)

### 4.1. Проблема классического `order: integer`
При обычном целочисленном порядке вставка задачи наверх списка из $N$ элементов требует выполнения:
$$\text{UPDATE tasks SET order = order + 1 WHERE column\_id = \$col AND order} \ge \text{\$target\_order}$$
Это операция $O(N)$ записи, вызывающая блокировки строк (row-level locks) и деградацию БД при одновременной работе пользователей.

### 4.2. Решение: строковый Lexorank
Каждая позиция представляет собой строку переменной длины в лексикографическом порядке (алфавит `0-9a-z`):
- Начальные задачи в колонке: `position = "0|hzzzzz:"`
- Новая задача в конце: генерируется ранг больше текущего максимального.
- Задача перемещается между рангами `A` и `B`: генерируется строка `C`, удовлетворяющая условию $A < C < B$ (например, между `"a0"` и `"a1"` генерируется `"a0V"`).

**Результат:** При Drag-and-Drop выполняется ровно **один SQL-запрос `UPDATE`** вне зависимости от количества карточек в колонке:
```sql
UPDATE tasks 
SET column_id = $1, position = $2, updated_at = NOW() 
WHERE id = $3;
```

---

## 5. REST API Контракты

Все ответы возвращаются в стандартной JSON-обёртке:
```typescript
// Успешный ответ
type ApiResponse<T> = {
  success: true;
  data: T;
};

// Ошибка
type ApiError = {
  success: false;
  error: {
    code: string;       // Например: "UNAUTHORIZED", "VALIDATION_ERROR", "NOT_FOUND"
    message: string;    // Читаемое описание для разработчика/клиента
    details?: unknown;  // Ошибки Zod валидации по полям
  };
};
```

### 5.1. Аутентификация (`/api/v1/auth`)
- `POST /register`: `{ email, password, name }` -> `{ user: User }` (ставит auth cookie)
- `POST /login`: `{ email, password }` -> `{ user: User }` (ставит auth cookie)
- `POST /logout`: очищает cookie сессии
- `GET /me`: возвращает профиль текущего пользователя

### 5.2. Рабочие пространства и участники (`/api/v1/workspaces`)
- `GET /`: список воркспейсов, где состоит пользователь
- `POST /`: `{ name, slug }` -> создаёт воркспейса и делает пользователя `owner`
- `GET /:slug`: метаданные воркспейса + список участников с ролями
- `POST /:slug/members`: `{ email, role }` -> добавление участника

### 5.3. Проекты и доски (`/api/v1/projects`, `/api/v1/boards`)
- `GET /workspaces/:workspaceId/projects`: список проектов воркспейса
- `POST /workspaces/:workspaceId/projects`: `{ name, key }` -> создание проекта (в транзакции автоматически создаётся `Main Board` с 3 колонками `To Do`, `In Progress`, `Done`)
- `GET /projects/:projectId/boards`: список досок проекта (облегчённый `BoardSummary`)
- `POST /projects/:projectId/boards`: `{ name }` -> создание новой доски со стартовыми колонками
- `GET /boards/:boardId`: получение метаданных доски и списка колонок (отсортированных по `position ASC`)
- `POST /boards/:boardId/columns`: `{ name }` -> создание колонки (позиция Lexorank рассчитывается на сервере)
- `PATCH /columns/:columnId/move`: `{ position }` -> изменение порядка колонки *(планируется)*

### 5.4. Задачи (`/api/v1/tasks`)
- `GET /boards/:boardId/tasks`:
  - **Query-параметры:**
    - `search?: string` (поиск по title и number)
    - `priority?: "none" | "low" | "medium" | "high" | "urgent"` (множественный выбор через запятую)
    - `assigneeId?: string`
    - `tagIds?: string` (через запятую)
    - `dueBefore?: string` (ISO дата)
- `POST /boards/:boardId/tasks`:
  ```json
  {
    "columnId": "uuid",
    "title": "Спроектировать схему БД",
    "description": "Markdown текст...",
    "priority": "high",
    "assigneeId": "uuid",
    "dueDate": "2026-11-10T18:00:00Z",
    "position": "0|hzzzzz:"
  }
  ```
- `PATCH /tasks/:taskId`: частичное обновление атрибутов задачи
- `PATCH /tasks/:taskId/move`:
  ```json
  {
    "targetColumnId": "uuid",
    "position": "0|i00002:"
  }
  ```
- `DELETE /tasks/:taskId`: удаление задачи

---

## 6. Стратегия управления состоянием и Optimistic UI

### 6.1. Разделение стейта
- **Server State (TanStack Query):** Задачи, колонки, проекты, воркспейсы. Является проекцией состояния БД.
- **Client UI State (Zustand):** Состояние сайдбара (collapsed/open), активные модальные окна, драфты несохранённых форм.
- **URL Query State (Search Params):** Активные фильтры поиска, приоритетов и тегов. Должны сохраняться в URL, чтобы доской можно было делиться по ссылке в нужном представлении.

### 6.2. Жизненный цикл Optimistic UI при Drag-and-Drop
```
[User завершил Drag] 
       │
       ▼
1. onMutate:
   ├── Отменить активные refetch-запросы: queryClient.cancelQueries({ queryKey })
   ├── Сделать snapshot текущего кэша доски: const previousData = queryClient.getQueryData(...)
   ├── Рассчитать Lexorank между соседями точки сброса
   └── queryClient.setQueryData: МГНОВЕННО переставить карточку в интерфейсе
       │
       ├──► [УСПЕХ] ──► onSettled: queryClient.invalidateQueries (тихая синхронизация)
       │
       └──► [ОШИБКА] ─► onError: 
                        ├── queryClient.setQueryData(previousData) (откат к снимку)
                        └── Показать Toast с понятным сообщением об ошибке
```

---

## 7. Безопасность и RBAC (Role-Based Access Control)

1. **Транспортная безопасность токенов:** JWT access-токен передаётся в заголовке `Cookie` с флагами `HttpOnly` (JS не имеет доступа к токену, защита от XSS), `SameSite=Lax` (защита от CSRF) и `Secure` в production.
2. **Иерархия прав в Workspace:**
   - `owner`: Полный доступ, удаление воркспейса, смена владельца.
   - `admin`: Создание проектов, управление колонками, добавление/удаление участников.
   - `member`: Создание и перемещение задач, редактирование своих и назначенных задач.
3. **Изоляция арендаторов (Multi-tenancy isolation):** Любой запрос на изменение сущности (`Board`, `Column`, `Task`) в бэкенд-сервисе проверяет, принадлежит ли данная сущность проекту и воркспейсу, в котором авторизован пользователь.
