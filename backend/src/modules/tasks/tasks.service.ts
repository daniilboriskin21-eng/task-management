import { and, eq, inArray, sql } from "drizzle-orm";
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
import type { CreateTaskInput } from "./tasks.schema.js";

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
}
