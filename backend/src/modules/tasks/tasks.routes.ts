import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { authenticate } from "../../common/guards.js";
import { TaskService } from "./tasks.service.js";
import { createTaskSchema, taskResponseSchema } from "./tasks.schema.js";

export const boardTaskRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook("preHandler", authenticate);

  // POST /api/v1/boards/:boardId/tasks
  app.post(
    "/",
    {
      schema: {
        params: z.object({
          boardId: z.string().uuid(),
        }),
        body: createTaskSchema,
        response: {
          201: z.object({
            success: z.literal(true),
            data: taskResponseSchema,
          }),
        },
      },
    },
    async (request, reply) => {
      const { boardId } = request.params;
      const task = await TaskService.createTask(
        request.user.id,
        boardId,
        request.body,
      );

      return reply.status(201).send({
        success: true as const,
        data: task,
      });
    },
  );
};
