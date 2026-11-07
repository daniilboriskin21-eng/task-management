import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { authenticate } from '../../common/guards.js';
import { WorkspaceService } from './workspace.service.js';
import {
  createWorkspaceSchema,
  workspaceWithRoleResponseSchema,
} from './workspace.schema.js';

export const workspaceRoutes: FastifyPluginAsyncZod = async (app) => {
  // Все эндпоинты воркспейсов требуют аутентификации
  app.addHook('preHandler', authenticate);

  // 1. Получение списка всех воркспейсов текущего пользователя
  app.get(
    '/',
    {
      schema: {
        response: {
          200: z.object({
            success: z.literal(true),
            data: z.array(workspaceWithRoleResponseSchema),
          }),
        },
      },
    },
    async (request) => {
      const userWorkspaces = await WorkspaceService.getUserWorkspaces(request.user.id);

      return {
        success: true as const,
        data: userWorkspaces,
      };
    },
  );

  // 2. Создание нового воркспейса
  app.post(
    '/',
    {
      schema: {
        body: createWorkspaceSchema,
        response: {
          201: z.object({
            success: z.literal(true),
            data: workspaceWithRoleResponseSchema,
          }),
        },
      },
    },
    async (request, reply) => {
      const newWorkspace = await WorkspaceService.create(request.user.id, request.body);

      return reply.status(201).send({
        success: true as const,
        data: newWorkspace,
      });
    },
  );
};