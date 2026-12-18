import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { authenticate } from "../../common/guards.js";
import { BoardService } from "./boards.service.js";
import {
  boardDetailsResponseSchema,
  boardSummaryResponseSchema,
  columnResponseSchema,
  createBoardSchema,
  createColumnSchema,
} from "./boards.schema.js";

export const projectBoardRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook("preHandler", authenticate);

  // 1. Получение списка досок проекта
  app.get(
    "/",
    {
      schema: {
        params: z.object({
          projectId: z.string().uuid(),
        }),
        response: {
          200: z.object({
            success: z.literal(true),
            data: z.array(boardSummaryResponseSchema),
          }),
        },
      },
    },
    async (request) => {
      const { projectId } = request.params;
      const list = await BoardService.getProjectBoards(
        request.user.id,
        projectId,
      );

      return {
        success: true as const,
        data: list,
      };
    },
  );

  // 2. Создание новой доски внутри проекта
  app.post(
    "/",
    {
      schema: {
        params: z.object({
          projectId: z.string().uuid(),
        }),
        body: createBoardSchema,
        response: {
          201: z.object({
            success: z.literal(true),
            data: boardDetailsResponseSchema,
          }),
        },
      },
    },
    async (request, reply) => {
      const { projectId } = request.params;
      const newBoard = await BoardService.createBoard(
        request.user.id,
        projectId,
        request.body,
      );

      return reply.status(201).send({
        success: true as const,
        data: newBoard,
      });
    },
  );
};

export const boardRoutes: FastifyPluginAsyncZod = async (app) => {
  app.addHook("preHandler", authenticate);

  // 1. Получение доски с отсортированными колонками
  app.get(
    "/:boardId",
    {
      schema: {
        params: z.object({
          boardId: z.string().uuid(),
        }),
        response: {
          200: z.object({
            success: z.literal(true),
            data: boardDetailsResponseSchema,
          }),
        },
      },
    },
    async (request) => {
      const { boardId } = request.params;
      const board = await BoardService.getBoardById(request.user.id, boardId);

      return {
        success: true as const,
        data: board,
      };
    },
  );

  // 2. Добавление колонки на доску
  app.post(
    "/:boardId/columns",
    {
      schema: {
        params: z.object({
          boardId: z.string().uuid(),
        }),
        body: createColumnSchema,
        response: {
          201: z.object({
            success: z.literal(true),
            data: columnResponseSchema,
          }),
        },
      },
    },
    async (request, reply) => {
      const { boardId } = request.params;
      const newColumn = await BoardService.createColumn(
        request.user.id,
        boardId,
        request.body,
      );

      return reply.status(201).send({
        success: true as const,
        data: newColumn,
      });
    },
  );
};
