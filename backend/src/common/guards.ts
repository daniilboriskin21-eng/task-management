import type { FastifyReply, FastifyRequest } from "fastify";
import { and, eq } from "drizzle-orm";
import {
  UnauthorizedError,
  ForbiddenError,
  BadRequestError,
} from "./errors.js";
import { db } from "../db/index.js";
import { workspaceMembers, type WorkspaceRole } from "../db/schema/index.js";

// PreHandler хук для обязательной проверки аутентификации
export async function authenticate(
  request: FastifyRequest,
  _reply: FastifyReply,
) {
  try {
    await request.jwtVerify();
  } catch {
    throw new UnauthorizedError("Authentication required");
  }
}

// Иерархия весов: чем выше число, тем выше привилегии
const ROLE_HIERARCHY: Record<WorkspaceRole, number> = {
  member: 1,
  admin: 2,
  owner: 3,
};

export function requireWorkspaceRole(requireRole: WorkspaceRole) {
  return async function (request: FastifyRequest, _reply: FastifyReply) {
    if (!request.user) {
      throw new UnauthorizedError("Authentication required");
    }

    const params = request.params as { workspaceId?: string };
    const workspaceId = params.workspaceId;

    if (!workspaceId) {
      throw new BadRequestError(
        "Workspace ID parameter is required for role validation",
      );
    }

    // Ищем членство пользователя в указанном воркспейсе
    const membership = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, workspaceId),
        eq(workspaceMembers.userId, request.user.id),
      ),
    });

    if (!membership) {
      throw new ForbiddenError("You are not a member of this workspace");
    }

    // Если уровень прав пользователя ниже требуемого - доступ запрещен
    if (ROLE_HIERARCHY[membership.role] < ROLE_HIERARCHY[requireRole]) {
      throw new ForbiddenError("Insufficient permissions in this workspace");
    }
  };
}
