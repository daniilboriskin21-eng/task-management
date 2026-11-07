import { and, eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { projects } from "../../db/schema/index.js";
import { ConflictError } from "../../common/errors.js";
import type { CreateProjectInput } from "./projects.schema.js";

export class ProjectService {
  // 1. Создание проекта внутри воркспейса
  static async create(workspaceId: string, input: CreateProjectInput) {
    const normalizedKey = input.key.toUpperCase().trim();

    // Проверяем уникальность ключа в рамках воркспейса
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

    const [newProject] = await db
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

    return {
      id: newProject.id,
      workspaceId: newProject.workspaceId,
      name: newProject.name,
      key: newProject.key,
      createdAt: newProject.createdAt.toISOString(),
    };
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
