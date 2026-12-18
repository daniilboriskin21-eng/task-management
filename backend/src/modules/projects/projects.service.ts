import { and, eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { boards, columns, projects } from "../../db/schema/index.js";
import { ConflictError } from "../../common/errors.js";
import { LexoRank } from "../../common/lexorank.js";
import type { CreateProjectInput } from "./projects.schema.js";

export class ProjectService {
  // 1. Создание проекта внутри воркспейса (+ дефолтная доска и колонки)
  static async create(workspaceId: string, input: CreateProjectInput) {
    const normalizedKey = input.key.toUpperCase().trim();

    const existingProject = await db.query.projects.findFirst({
      where: and(
        eq(projects.workspaceId, workspaceId),
        eq(projects.key, normalizedKey),
      ),
    });

    if (existingProject) {
      throw new ConflictError(
        `Project with key "${normalizedKey}" already exists in this workspace`,
      );
    }

    return await db.transaction(async (tx) => {
      const [newProject] = await tx
        .insert(projects)
        .values({
          workspaceId,
          name: input.name.trim(),
          key: normalizedKey,
        })
        .returning();

      if (!newProject) {
        throw new Error("Failed to create project");
      }

      const [defaultBoard] = await tx
        .insert(boards)
        .values({
          projectId: newProject.id,
          name: "Main Board",
        })
        .returning();

      if (defaultBoard) {
        const todoPos = LexoRank.initial();
        const inProgressPos = LexoRank.between(todoPos, null);
        const donePos = LexoRank.between(inProgressPos, null);

        await tx.insert(columns).values([
          { boardId: defaultBoard.id, name: "To Do", position: todoPos },
          {
            boardId: defaultBoard.id,
            name: "In Progress",
            position: inProgressPos,
          },
          { boardId: defaultBoard.id, name: "Done", position: donePos },
        ]);
      }

      return {
        id: newProject.id,
        workspaceId: newProject.workspaceId,
        name: newProject.name,
        key: newProject.key,
        createdAt: newProject.createdAt.toISOString(),
      };
    });
  }

  // 2. Получение всех проектов воркспейса
  static async getWorkspaceProjects(workspaceId: string) {
    const list = await db.query.projects.findMany({
      where: eq(projects.workspaceId, workspaceId),
      orderBy: (projects, { asc }) => [asc(projects.createdAt)],
    });

    return list.map((p) => ({
      id: p.id,
      workspaceId: p.workspaceId,
      name: p.name,
      key: p.key,
      createdAt: p.createdAt.toISOString(),
    }));
  }
}
