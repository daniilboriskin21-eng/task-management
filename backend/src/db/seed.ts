import { db, pool } from "./index.js";
import {
  users,
  workspaces,
  workspaceMembers,
  projects,
  boards,
  columns,
  tasks,
  tags,
  taskTags,
} from "./schema/index.js";

async function seed() {
  console.log("🌱 Starting database seeding...");

  try {
    // 1. Очистка таблиц перед сидированием (в правильном порядке зависимостей)
    console.log("🧹 Cleaning existing data...");
    await db.delete(taskTags);
    await db.delete(tasks);
    await db.delete(tags);
    await db.delete(columns);
    await db.delete(boards);
    await db.delete(projects);
    await db.delete(workspaceMembers);
    await db.delete(workspaces);
    await db.delete(users);

    // 2. Создаем демо-пользователя
    console.log("👤 Creating demo user...");
    const [user] = await db
      .insert(users)
      .values({
        email: "demo@example.com",
        // Заглушка хэша пароля (полноценный Argon2 подключим на этапе B3)
        passwordHash:
          "$argon2id$v=19$m=65536,t=3,p=4$mockpasswordhashforseeding",
        name: "Alex Developer",
        avatarUrl:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
      })
      .returning();

    if (!user) throw new Error("Failed to create user");

    // 3. Создаем воркспейс
    console.log("🏢 Creating workspace...");
    const [workspace] = await db
      .insert(workspaces)
      .values({
        name: "Acme Corp",
        slug: "acme-corp",
        ownerId: user.id,
      })
      .returning();

    if (!workspace) throw new Error("Failed to create workspace");

    // 4. Добавляем пользователя как владельца в workspace_members
    await db.insert(workspaceMembers).values({
      workspaceId: workspace.id,
      userId: user.id,
      role: "owner",
    });

    // 5. Создаем проект
    console.log("📁 Creating project...");
    const [project] = await db
      .insert(projects)
      .values({
        workspaceId: workspace.id,
        name: "Task Management App",
        key: "DEV",
      })
      .returning();

    if (!project) throw new Error("Failed to create project");

    // 6. Создаем Канбан-доску
    console.log("📋 Creating board and columns...");
    const [board] = await db
      .insert(boards)
      .values({
        projectId: project.id,
        name: "Sprint Board",
      })
      .returning();

    if (!board) throw new Error("Failed to create board");

    // 7. Создаем колонки с Lexorank-позициями
    const [todoCol, inProgressCol, doneCol] = await db
      .insert(columns)
      .values([
        { boardId: board.id, name: "To Do", position: "01" },
        { boardId: board.id, name: "In Progress", position: "02" },
        { boardId: board.id, name: "Done", position: "03" },
      ])
      .returning();

    if (!todoCol || !inProgressCol || !doneCol) {
      throw new Error("Failed to create columns");
    }

    // 8. Создаем теги
    console.log("🏷️ Creating tags...");
    const [bugTag, featTag, uiTag] = await db
      .insert(tags)
      .values([
        { workspaceId: workspace.id, name: "Bug", color: "#ef4444" },
        { workspaceId: workspace.id, name: "Feature", color: "#3b82f6" },
        { workspaceId: workspace.id, name: "UI/UX", color: "#8b5cf6" },
      ])
      .returning();

    if (!bugTag || !featTag || !uiTag) throw new Error("Failed to create tags");

    // 9. Создаем 10 задач
    console.log("📝 Creating 10 demo tasks...");
    const createdTasks = await db
      .insert(tasks)
      .values([
        {
          projectId: project.id,
          columnId: todoCol.id,
          number: 1,
          title: "Настроить аутентификацию через JWT и куки",
          description:
            "Реализовать эндпоинты входа, регистрации и защищённый preHandler хук.",
          priority: "urgent",
          position: "01",
          creatorId: user.id,
          assigneeId: user.id,
        },
        {
          projectId: project.id,
          columnId: todoCol.id,
          number: 2,
          title: "Добавить компонент бокового меню (Sidebar)",
          description:
            "Коллапсируемый сайдбар в стиле Linear с переключением воркспейсов.",
          priority: "high",
          position: "02",
          creatorId: user.id,
        },
        {
          projectId: project.id,
          columnId: todoCol.id,
          number: 3,
          title: "Описать схемы валидации Zod для создания задачи",
          description:
            "Валидировать title (min 1, max 255), priority и dueDate.",
          priority: "medium",
          position: "03",
          creatorId: user.id,
          assigneeId: user.id,
        },
        {
          projectId: project.id,
          columnId: inProgressCol.id,
          number: 4,
          title: "Развернуть инфраструктуру базы данных в Docker",
          description:
            "PostgreSQL 16 с персистентным томом и проверкой pg_isready.",
          priority: "high",
          position: "01",
          creatorId: user.id,
          assigneeId: user.id,
        },
        {
          projectId: project.id,
          columnId: inProgressCol.id,
          number: 5,
          title: "Подключить Pragmatic Drag and Drop на клиенте",
          description:
            "Интеграция сенсоров перетаскивания для колонок и карточек.",
          priority: "urgent",
          position: "02",
          creatorId: user.id,
        },
        {
          projectId: project.id,
          columnId: inProgressCol.id,
          number: 6,
          title: "Реализовать фильтрацию задач по приоритету",
          description:
            "Синхронизация выбранных фильтров с параметрами URL (?priority=urgent).",
          priority: "low",
          position: "03",
          creatorId: user.id,
        },
        {
          projectId: project.id,
          columnId: doneCol.id,
          number: 7,
          title: "Инициализировать репозиторий проекта",
          description:
            "Создать структуру папок, настроить tsconfig и базовый package.json.",
          priority: "none",
          position: "01",
          creatorId: user.id,
          assigneeId: user.id,
        },
        {
          projectId: project.id,
          columnId: doneCol.id,
          number: 8,
          title: "Разработать архитектурную спецификацию",
          description:
            "Зафиксировать реляционную модель, REST контракты и дорожную карту.",
          priority: "high",
          position: "02",
          creatorId: user.id,
          assigneeId: user.id,
        },
        {
          projectId: project.id,
          columnId: doneCol.id,
          number: 9,
          title: "Настроить строгую конфигурацию окружения (env.ts)",
          description:
            "Паттерн Fail-Fast с валидацией PORT, DATABASE_URL и JWT_SECRET.",
          priority: "medium",
          position: "03",
          creatorId: user.id,
        },
        {
          projectId: project.id,
          columnId: doneCol.id,
          number: 10,
          title: "Реализовать единый обработчик ошибок Fastify",
          description:
            "Маппинг AppError и ZodError в строгий формат { success: false, error: ... }.",
          priority: "high",
          position: "04",
          creatorId: user.id,
          assigneeId: user.id,
        },
      ])
      .returning();

    // 10. Привязываем теги к первым задачам
    console.log("🔗 Linking tags to tasks...");
    await db.insert(taskTags).values([
      { taskId: createdTasks[0]!.id, tagId: featTag.id },
      { taskId: createdTasks[1]!.id, tagId: uiTag.id },
      { taskId: createdTasks[3]!.id, tagId: featTag.id },
      { taskId: createdTasks[4]!.id, tagId: uiTag.id },
    ]);

    console.log("✅ Seeding completed successfully!");
    console.log(`Summary:
    - 1 User (demo@example.com)
    - 1 Workspace (Acme Corp)
    - 1 Project (DEV)
    - 1 Board (Sprint Board) with 3 Columns
    - 10 Tasks
    - 3 Tags`);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
