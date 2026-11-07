import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { workspaces, workspaceMembers } from "../../db/schema/index.js";
import { ConflictError, NotFoundError } from "../../common/errors.js";
import type { CreateWorkspaceInput } from "./workspace.schema.js";

export class WorkspaceService {
  // Утилита для генерации URL-friendly слага
  private static generateSlug(name: string): string {
    const baseSlug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    // Добавляем короткий суффикс из 4 случайных символов для избежания коллизий
    const randomSuffix = Math.random().toString(36).substring(2, 6);
    return `${baseSlug || "workspace"}-${randomSuffix}`;
  }

  // 1. Создание воркспейса в транзакции
  static async create(userId: string, input: CreateWorkspaceInput) {
    const slug = this.generateSlug(input.name);

    // Выполняем обе операции атомарно
    const result = await db.transaction(async (tx) => {
      // 1. Создаем воркспейс
      const [newWorkspace] = await tx
        .insert(workspaces)
        .values({
          name: input.name.trim(),
          slug,
          ownerId: userId,
        })
        .returning();

      if (!newWorkspace) {
        throw new Error("Failed to create workspace");
      }

      // 2. Добавляем создателя в таблицу участников как owner
      await tx.insert(workspaceMembers).values({
        workspaceId: newWorkspace.id,
        userId,
        role: "owner",
      });

      return newWorkspace;
    });

    return {
      id: result.id,
      name: result.name,
      slug: result.slug,
      ownerId: result.ownerId,
      createdAt: result.createdAt.toISOString(),
      role: "owner" as const,
    };
  }

  // 2. Получение списка воркспейсов, где пользователь является участником
  static async getUserWorkspaces(userId: string) {
    const memberships = await db.query.workspaceMembers.findMany({
      where: eq(workspaceMembers.userId, userId),
      with: {
        workspace: true,
      },
    });

    return memberships.map((m) => ({
      id: m.workspace.id,
      name: m.workspace.name,
      slug: m.workspace.slug,
      ownerId: m.workspace.ownerId,
      createdAt: m.workspace.createdAt.toISOString(),
      role: m.role,
    }));
  }
}
