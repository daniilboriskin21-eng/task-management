import { and, eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { boards, columns, workspaceMembers } from "../../db/schema/index.js";
import { ForbiddenError, NotFoundError } from "../../common/errors.js";
import { LexoRank } from "../../common/lexorank.js";
import type { CreateColumnInput } from "./boards.schema.js";

export class BoardService {
  // 1. Получение доски со списком отсортированных колонок
  static async getBoardById(userId: string, boardId: string) {
    // Выбираем доску вместе с проектом и колонками (сортировка на уровне SQL)
    const board = await db.query.boards.findFirst({
      where: eq(boards.id, boardId),
      with: {
        project: true,
        columns: {
          orderBy: (columns, { asc }) => [asc(columns.position)],
        },
      },
    });

    if (!board) {
      throw new NotFoundError("Board not found");
    }

    // Проверяем, состоит ли пользователь в воркспейсе этого проекта
    const membership = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, board.project.workspaceId),
        eq(workspaceMembers.userId, userId),
      ),
    });

    if (!membership) {
      throw new ForbiddenError("You do not have access to this board");
    }

    return {
      id: board.id,
      projectId: board.projectId,
      name: board.name,
      createdAt: board.createdAt.toISOString(),
      columns: board.columns.map((col) => ({
        id: col.id,
        boardId: col.boardId,
        name: col.name,
        position: col.position,
        createdAt: col.createdAt.toISOString(),
      })),
    };
  }

  // 2. Создание новой колонки с вычислением позиции по Lexorank
  static async createColumn(
    userId: string,
    boardId: string,
    input: CreateColumnInput,
  ) {
    const board = await db.query.boards.findFirst({
      where: eq(boards.id, boardId),
      with: { project: true },
    });

    if (!board) {
      throw new NotFoundError("Board not found");
    }

    // Проверяем членство в воркспейсе
    const membership = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, board.project.workspaceId),
        eq(workspaceMembers.userId, userId),
      ),
    });

    if (!membership) {
      throw new ForbiddenError("You do not have access to modify this board");
    }

    // Находим последнюю колонку на доске по позиции
    const lastColumn = await db.query.columns.findFirst({
      where: eq(columns.boardId, boardId),
      orderBy: (columns, { desc }) => [desc(columns.position)],
    });

    // Генерируем новый ранг в самый конец списка (после последней колонки)
    const newPosition = LexoRank.between(lastColumn?.position, null);

    const [newCol] = await db
      .insert(columns)
      .values({
        boardId,
        name: input.name.trim(),
        position: newPosition,
      })
      .returning();

    if (!newCol) {
      throw new Error("Failed to create column");
    }

    return {
      id: newCol.id,
      boardId: newCol.boardId,
      name: newCol.name,
      position: newCol.position,
      createdAt: newCol.createdAt.toISOString(),
    };
  }
}
