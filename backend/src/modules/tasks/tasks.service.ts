import { and, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { db } from "../../db/index.js";
import {
  boards,
  columns,
  projects,
  tasks,
  tags,
  taskTags,
  workspaceMembers,
} from "../../db/schema/index.js";
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from "../../common/errors.js";
import { LexoRank } from "../../common/lexorank.js";
import type {
  CreateTaskInput,
  UpdateTaskInput,
  MoveTaskInput,
  GetTasksFilterInput,
} from "./tasks.schema.js";

export class TaskService {
  static async createTask(
    userId: string,
    boardId: string,
    input: CreateTaskInput,
  ) {
    // 1. Проверяем существование доски и проект
    const board = await db.query.boards.findFirst({
      where: eq(boards.id, boardId),
      with: { project: true },
    });

    if (!board) {
      throw new NotFoundError("Board not found");
    }

    // 2. Проверяем членство пользователя в воркспейсе
    const membership = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, board.project.workspaceId),
        eq(workspaceMembers.userId, userId),
      ),
    });

    if (!membership) {
      throw new ForbiddenError("You do not have access to this board");
    }

    // 3. Проверяем, что указанная колонка принадлежит именно этой доске
    const column = await db.query.columns.findFirst({
      where: and(eq(columns.id, input.columnId), eq(columns.boardId, boardId)),
    });

    if (!column) {
      throw new NotFoundError("Column not found on this board");
    }

    // 4. Если указан assigneeId, проверяем, что исполнитель состоит в этом воркспейсе
    if (input.assigneeId) {
      const assigneeMembership = await db.query.workspaceMembers.findFirst({
        where: and(
          eq(workspaceMembers.workspaceId, board.project.workspaceId),
          eq(workspaceMembers.userId, input.assigneeId),
        ),
      });

      if (!assigneeMembership) {
        throw new BadRequestError(
          "Assignee must be a member of this workspace",
        );
      }
    }

    // 5. Если указаны tagIds, проверяем, что все теги принадлежат этому воркспейсу
    if (input.tagIds && input.tagIds.length > 0) {
      const existingTags = await db.query.tags.findMany({
        where: and(
          eq(tags.workspaceId, board.project.workspaceId),
          inArray(tags.id, input.tagIds),
        ),
      });

      if (existingTags.length !== input.tagIds.length) {
        throw new BadRequestError(
          "One or more tags not found in this workspace",
        );
      }
    }

    // 6. Выполняем создание задачи внутри транзакции
    return await db.transaction(async (tx) => {
      // 6.1 Блокируем строку проекта (FOR UPDATE) для предотвращения гонки номеров задач
      await tx
        .select({ id: projects.id })
        .from(projects)
        .where(eq(projects.id, board.projectId))
        .for("update");

      // 6.2 Атомарно вычисляем следующий номер задачи в проекте
      const [maxNumberRow] = await tx
        .select({
          maxNumber: sql<number>`coalesce(max(${tasks.number}), 0)`,
        })
        .from(tasks)
        .where(eq(tasks.projectId, board.projectId));

      const nextNumber = Number(maxNumberRow?.maxNumber ?? 0) + 1;

      // 6.3 Находим последнюю задачу в колонке для генерации LexoRank позиции
      const lastTask = await tx.query.tasks.findFirst({
        where: eq(tasks.columnId, input.columnId),
        orderBy: (tasks, { desc }) => [desc(tasks.position)],
      });

      const position = LexoRank.between(lastTask?.position, null);

      // 6.4 Вставляем задачу
      const [newTask] = await tx
        .insert(tasks)
        .values({
          projectId: board.projectId,
          columnId: input.columnId,
          number: nextNumber,
          title: input.title,
          description: input.description ?? null,
          priority: input.priority,
          position,
          dueDate: input.dueDate ? new Date(input.dueDate) : null,
          assigneeId: input.assigneeId ?? null,
          creatorId: userId,
        })
        .returning();

      if (!newTask) {
        throw new Error("Failed to create task");
      }

      // 6.5 Привязываем теги в таблице task_tags
      if (input.tagIds && input.tagIds.length > 0) {
        await tx.insert(taskTags).values(
          input.tagIds.map((tagId) => ({
            taskId: newTask.id,
            tagId,
          })),
        );
      }

      // 6.6 Возвращаем созданную задачу со всеми связями
      const taskWithDetails = await tx.query.tasks.findFirst({
        where: eq(tasks.id, newTask.id),
        with: {
          assignee: {
            columns: {
              id: true,
              name: true,
              email: true,
              avatarUrl: true,
            },
          },
          taskTags: {
            with: {
              tag: true,
            },
          },
        },
      });

      if (!taskWithDetails) {
        throw new Error("Failed to load created task");
      }

      return {
        id: taskWithDetails.id,
        projectId: taskWithDetails.projectId,
        columnId: taskWithDetails.columnId,
        number: taskWithDetails.number,
        title: taskWithDetails.title,
        description: taskWithDetails.description,
        priority: taskWithDetails.priority,
        position: taskWithDetails.position,
        dueDate: taskWithDetails.dueDate
          ? taskWithDetails.dueDate.toISOString()
          : null,
        assigneeId: taskWithDetails.assigneeId,
        creatorId: taskWithDetails.creatorId,
        createdAt: taskWithDetails.createdAt.toISOString(),
        updatedAt: taskWithDetails.updatedAt.toISOString(),
        assignee: taskWithDetails.assignee
          ? {
              id: taskWithDetails.assignee.id,
              name: taskWithDetails.assignee.name,
              email: taskWithDetails.assignee.email,
              avatarUrl: taskWithDetails.assignee.avatarUrl,
            }
          : null,
        tags: taskWithDetails.taskTags.map((tt) => ({
          id: tt.tag.id,
          name: tt.tag.name,
          color: tt.tag.color,
        })),
      };
    });
  }

  // 2. Частичное обновление задачи
  static async updateTask(
    userId: string,
    taskId: string,
    input: UpdateTaskInput,
  ) {
    // Проверяем существование задачи и получаем проект/воркспейс
    const task = await db.query.tasks.findFirst({
      where: eq(tasks.id, taskId),
      with: { project: true },
    });

    if (!task) {
      throw new NotFoundError("Task not found");
    }

    // Проверяем доступ пользователя к воркспейсу
    const membership = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, task.project.workspaceId),
        eq(workspaceMembers.userId, userId),
      ),
    });

    if (!membership) {
      throw new ForbiddenError("You do not have access to this task");
    }

    // Если обновляется исполнитель — проверяем его членство в воркспейсе
    if (input.assigneeId) {
      const assigneeMembership = await db.query.workspaceMembers.findFirst({
        where: and(
          eq(workspaceMembers.workspaceId, task.project.workspaceId),
          eq(workspaceMembers.userId, input.assigneeId),
        ),
      });

      if (!assigneeMembership) {
        throw new BadRequestError(
          "Assignee must be a member of this workspace",
        );
      }
    }

    // Если переданы теги — проверяем их принадлежность воркспейсу
    if (input.tagIds && input.tagIds.length > 0) {
      const existingTags = await db.query.tags.findMany({
        where: and(
          eq(tags.workspaceId, task.project.workspaceId),
          inArray(tags.id, input.tagIds),
        ),
      });

      if (existingTags.length !== input.tagIds.length) {
        throw new BadRequestError(
          "One or more tags not found in this workspace",
        );
      }
    }

    // Формируем объект обновлений для таблицы tasks
    const updateValues: Partial<typeof tasks.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (input.title !== undefined) updateValues.title = input.title;
    if (input.description !== undefined)
      updateValues.description = input.description;
    if (input.priority !== undefined) updateValues.priority = input.priority;
    if (input.dueDate !== undefined) {
      updateValues.dueDate = input.dueDate ? new Date(input.dueDate) : null;
    }
    if (input.assigneeId !== undefined)
      updateValues.assigneeId = input.assigneeId;

    return await db.transaction(async (tx) => {
      // Обновляем поля задачи, если они были переданы
      if (Object.keys(updateValues).length > 1) {
        await tx.update(tasks).set(updateValues).where(eq(tasks.id, taskId));
      }

      // Если передан список тегов — синхронизируем связующую таблицу
      if (input.tagIds !== undefined) {
        await tx.delete(taskTags).where(eq(taskTags.taskId, taskId));

        if (input.tagIds.length > 0) {
          await tx.insert(taskTags).values(
            input.tagIds.map((tagId) => ({
              taskId,
              tagId,
            })),
          );
        }
      }

      // Возвращаем актуальное состояние задачи
      const updatedTask = await tx.query.tasks.findFirst({
        where: eq(tasks.id, taskId),
        with: {
          assignee: {
            columns: {
              id: true,
              name: true,
              email: true,
              avatarUrl: true,
            },
          },
          taskTags: {
            with: {
              tag: true,
            },
          },
        },
      });

      if (!updatedTask) {
        throw new Error("Failed to load updated task");
      }

      return {
        id: updatedTask.id,
        projectId: updatedTask.projectId,
        columnId: updatedTask.columnId,
        number: updatedTask.number,
        title: updatedTask.title,
        description: updatedTask.description,
        priority: updatedTask.priority,
        position: updatedTask.position,
        dueDate: updatedTask.dueDate ? updatedTask.dueDate.toISOString() : null,
        assigneeId: updatedTask.assigneeId,
        creatorId: updatedTask.creatorId,
        createdAt: updatedTask.createdAt.toISOString(),
        updatedAt: updatedTask.updatedAt.toISOString(),
        assignee: updatedTask.assignee
          ? {
              id: updatedTask.assignee.id,
              name: updatedTask.assignee.name,
              email: updatedTask.assignee.email,
              avatarUrl: updatedTask.assignee.avatarUrl,
            }
          : null,
        tags: updatedTask.taskTags.map((tt) => ({
          id: tt.tag.id,
          name: tt.tag.name,
          color: tt.tag.color,
        })),
      };
    });
  }

  // 3. Удаление задачи
  static async deleteTask(userId: string, taskId: string) {
    const task = await db.query.tasks.findFirst({
      where: eq(tasks.id, taskId),
      with: { project: true },
    });

    if (!task) {
      throw new NotFoundError("Task not found");
    }

    const membership = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, task.project.workspaceId),
        eq(workspaceMembers.userId, userId),
      ),
    });

    if (!membership) {
      throw new ForbiddenError("You do not have access to this task");
    }

    await db.delete(tasks).where(eq(tasks.id, taskId));

    return { id: taskId };
  }

  // 4. Перемещение задачи DnD (изменение колонки и/или позиции LexoRank)
  static async moveTask(userId: string, taskId: string, input: MoveTaskInput) {
    // 1. Извлекаем задачу вместе с текущей колонкой и проектом
    const task = await db.query.tasks.findFirst({
      where: eq(tasks.id, taskId),
      with: {
        project: true,
        column: true,
      },
    });

    if (!task) {
      throw new NotFoundError("Task not found");
    }

    // 2. Проверяем доступ пользователя к воркспейсу
    const membership = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, task.project.workspaceId),
        eq(workspaceMembers.userId, userId),
      ),
    });

    if (!membership) {
      throw new ForbiddenError("You do not have access to this task");
    }

    // 3. Проверяем существование целевой колонки
    const targetColumn = await db.query.columns.findFirst({
      where: eq(columns.id, input.targetColumnId),
    });

    if (!targetColumn) {
      throw new NotFoundError("Target column not found");
    }

    // 4. Проверяем, что целевая колонка принадлежит той же доске
    if (targetColumn.boardId !== task.column.boardId) {
      throw new BadRequestError(
        "Target column does not belong to the same board",
      );
    }

    // 5. Выполняем атомарный UPDATE ровно за один O(1) запрос
    const [updatedTask] = await db
      .update(tasks)
      .set({
        columnId: input.targetColumnId,
        position: input.position,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, taskId))
      .returning({
        id: tasks.id,
        columnId: tasks.columnId,
        position: tasks.position,
        updatedAt: tasks.updatedAt,
      });

    if (!updatedTask) {
      throw new Error("Failed to move task");
    }

    return {
      id: updatedTask.id,
      columnId: updatedTask.columnId,
      position: updatedTask.position,
      updatedAt: updatedTask.updatedAt.toISOString(),
    };
  }

  // 5. Выборка задач доски с динамической SQL-фильтрацией
  static async getBoardTasks(
    userId: string,
    boardId: string,
    filters: GetTasksFilterInput,
  ) {
    // 1. Проверяем доску и проект
    const board = await db.query.boards.findFirst({
      where: eq(boards.id, boardId),
      with: { project: true },
    });

    if (!board) {
      throw new NotFoundError("Board not found");
    }

    // 2. Проверяем членство пользователя в воркспейсе
    const membership = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, board.project.workspaceId),
        eq(workspaceMembers.userId, userId),
      ),
    });

    if (!membership) {
      throw new ForbiddenError("You do not have access to this board");
    }

    // 3. Получаем список колонок этой доски
    const boardColumns = await db
      .select({ id: columns.id })
      .from(columns)
      .where(eq(columns.boardId, boardId));

    const columnIds = boardColumns.map((c) => c.id);

    // Если на доске нет колонок — задач быть не может
    if (columnIds.length === 0) {
      return [];
    }

    // 4. Динамически собираем массив условий для SQL WHERE
    const conditions: (SQL | undefined)[] = [
      inArray(tasks.columnId, columnIds),
    ];

    // 4.1 Поиск по названию или по номеру (поддерживает "42" и "DEV-42")
    if (filters.search) {
      const search = filters.search.trim();
      const numberMatch = search.match(/^(?:[A-Za-z]+-)?(\d+)$/);

      if (numberMatch && numberMatch[1]) {
        const taskNum = parseInt(numberMatch[1], 10);
        conditions.push(
          or(ilike(tasks.title, `%${search}%`), eq(tasks.number, taskNum)),
        );
      } else {
        conditions.push(ilike(tasks.title, `%${search}%`));
      }
    }

    // 4.2 Фильтрация по приоритету (множественный выбор)
    if (filters.priority && filters.priority.length > 0) {
      conditions.push(inArray(tasks.priority, filters.priority));
    }

    // 4.3 Фильтрация по исполнителю
    if (filters.assigneeId) {
      conditions.push(eq(tasks.assigneeId, filters.assigneeId));
    }

    // 4.4 Фильтрация по тегам
    if (filters.tagIds && filters.tagIds.length > 0) {
      const matchingTaskTags = await db
        .select({ taskId: taskTags.taskId })
        .from(taskTags)
        .where(inArray(taskTags.tagId, filters.tagIds));

      const matchingTaskIds = matchingTaskTags.map((tt) => tt.taskId);

      // Если ни у одной задачи нет этих тегов — сразу возвращаем пустой список
      if (matchingTaskIds.length === 0) {
        return [];
      }

      conditions.push(inArray(tasks.id, matchingTaskIds));
    }

    // 5. Выполняем запрос с сортировкой по позиции (LexoRank)
    const tasksList = await db.query.tasks.findMany({
      where: and(...conditions),
      orderBy: (tasks, { asc }) => [asc(tasks.position)],
      with: {
        assignee: {
          columns: {
            id: true,
            name: true,
            email: true,
            avatarUrl: true,
          },
        },
        taskTags: {
          with: {
            tag: true,
          },
        },
      },
    });

    return tasksList.map((task) => ({
      id: task.id,
      projectId: task.projectId,
      columnId: task.columnId,
      number: task.number,
      title: task.title,
      description: task.description,
      priority: task.priority,
      position: task.position,
      dueDate: task.dueDate ? task.dueDate.toISOString() : null,
      assigneeId: task.assigneeId,
      creatorId: task.creatorId,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
      assignee: task.assignee
        ? {
            id: task.assignee.id,
            name: task.assignee.name,
            email: task.assignee.email,
            avatarUrl: task.assignee.avatarUrl,
          }
        : null,
      tags: task.taskTags.map((tt) => ({
        id: tt.tag.id,
        name: tt.tag.name,
        color: tt.tag.color,
      })),
    }));
  }
}
