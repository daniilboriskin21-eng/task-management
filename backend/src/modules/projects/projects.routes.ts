import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { authenticate, requireWorkspaceRole } from "../../common/guards.js";
import { ProjectService } from "./projects.service.js";
import {
  createProjectSchema,
  projectResponseSchema,
} from "./projects.schema.js";

export const projectRoutes: FastifyPluginAsyncZod = async (app) => {
  // Базовая аутентификация для всех эндпоинтов проектов
  app.addHook("preHandler", authenticate);

  // 1. Получение проектов воркспейса (доступно всем участникам: member, admin, owner)
  app.get(
    "/",
    {
      preHandler: [requireWorkspaceRole("member")],
      schema: {
        params: z.object({
          workspaceId: z.string().uuid(),
        }),
        response: {
          200: z.object({
            success: z.literal(true),
            data: z.array(projectResponseSchema),
          }),
        },
      },
    },
    async (request) => {
      const { workspaceId } = request.params;
      const projects = await ProjectService.getWorkspaceProjects(workspaceId);

      return {
        success: true as const,
        data: projects,
      };
    },
  );

  // 2. Создание проекта (требует прав admin или owner)
  app.post(
    "/",
    {
      preHandler: [requireWorkspaceRole("admin")],
      schema: {
        params: z.object({
          workspaceId: z.string().uuid(),
        }),
        body: createProjectSchema,
        response: {
          201: z.object({
            success: z.literal(true),
            data: projectResponseSchema,
          }),
        },
      },
    },
    async (request, reply) => {
      const { workspaceId } = request.params;
      const newProject = await ProjectService.create(workspaceId, request.body);

      return reply.status(201).send({
        success: true as const,
        data: newProject,
      });
    },
  );
};
