import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { authenticate } from "../../common/guards.js";
import { TaskService } from "./tasks.service.js";
import {
  createTaskSchema,
  taskResponseSchema,
  updateTaskSchema,
  moveTaskSchema,
  moveTaskResponseSchema,
  getTasksFilterSchema,
} from "./tasks.schema.js";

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

  // GET /api/v1/boards/:boardId/tasks
  app.get(
    "/",
    {
      schema: {
        params: z.object({
          boardId: z.string().uuid(),
        }),
        querystring: getTasksFilterSchema,
        response: {
          200: z.object({
            success: z.literal(true),
            data: z.array(taskResponseSchema),
          }),
        },
      },
    },
    async (request) => {
      const { boardId } = request.params;
      const tasks = await TaskService.getBoardTasks(
        request.user.id,
        boardId,
        request.query,
      );

      return {
        success: true as const,
        data: tasks,
      };
    },
  );
};

// Маршруты для операций с конкретной задачей (/api/v1/tasks/:taskId)
export const taskRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook("preHandler", authenticate);
  // PATCH /api/v1/tasks/:taskId
  app.patch(
    "/:taskId",
    {
      schema: {
        params: z.object({
          taskId: z.string().uuid(),
        }),
        body: updateTaskSchema,
        response: {
          200: z.object({
            success: z.literal(true),
            data: taskResponseSchema,
          }),
        },
      },
    },
    async (request) => {
      const { taskId } = request.params;
      const updated = await TaskService.updateTask(
        request.user.id,
        taskId,
        request.body,
      );
      return {
        success: true as const,
        data: updated,
      };
    },
  );

  // PATCH /api/v1/tasks/:taskId/move
  app.patch(
    "/:taskId/move",
    {
      schema: {
        params: z.object({
          taskId: z.string().uuid(),
        }),
        body: moveTaskSchema,
        response: {
          200: z.object({
            success: z.literal(true),
            data: moveTaskResponseSchema,
          }),
        },
      },
    },
    async (request) => {
      const { taskId } = request.params;
      const result = await TaskService.moveTask(
        request.user.id,
        taskId,
        request.body,
      );

      return {
        success: true as const,
        data: result,
      };
    },
  );

  // DELETE /api/v1/tasks/:taskId
  app.delete(
    "/:taskId",
    {
      schema: {
        params: z.object({
          taskId: z.string().uuid(),
        }),
        response: {
          200: z.object({
            success: z.literal(true),
            data: z.object({
              id: z.string().uuid(),
            }),
          }),
        },
      },
    },
    async (request) => {
      const { taskId } = request.params;
      const result = await TaskService.deleteTask(request.user.id, taskId);
      return {
        success: true as const,
        data: result,
      };
    },
  );
};
