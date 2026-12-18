import Fastify from "fastify";
import cors from "@fastify/cors";
import cookie from "@fastify/cookie";
import {
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from "fastify-type-provider-zod";
import { z } from "zod";
import jwt from "@fastify/jwt";

import { env } from "./config/env.js";
import { errorHandler } from "./common/errors.js";
import { pool } from "./db/index.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { workspaceRoutes } from "./modules/workspaces/workspace.routes.js";
import { projectRoutes } from "./modules/projects/projects.routes.js";
import {
  boardRoutes,
  projectBoardRoutes,
} from "./modules/boards/boards.routes.js";
import { boardTaskRoutes, taskRoutes } from "./modules/tasks/tasks.routes.js";

export function buildApp() {
  const app = Fastify({
    logger:
      env.NODE_ENV === "development"
        ? {
            transport: {
              target: "pino-pretty",
              options: { colorize: true },
            },
          }
        : true,
  }).withTypeProvider<ZodTypeProvider>();

  // Настройка Zod валидатора и сериализатора
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  // Регистрация плагинов
  app.register(cors, {
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  });

  app.register(cookie, {
    secret: env.JWT_SECRET,
  });

  app.register(jwt, {
    secret: env.JWT_SECRET,
    cookie: {
      cookieName: "token",
      signed: false,
    },
  });

  // Централизованный обработчик ошибок
  app.setErrorHandler(errorHandler);

  // Регистрируем роут auth
  app.register(authRoutes, { prefix: "/api/v1/auth" });

  // Регистрируем роут для воркспейсов
  app.register(workspaceRoutes, { prefix: "/api/v1/workspaces" });

  // Регистрируем роут для проектов внутри воркспейсов
  app.register(projectRoutes, {
    prefix: "/api/v1/workspaces/:workspaceId/projects",
  });

  // Регистрируем роут для доски с задачами
  app.register(boardRoutes, { prefix: "/api/v1/boards" });

  // Регистрируем роут для списка/создания досок внутри проекта
  app.register(projectBoardRoutes, {
    prefix: "/api/v1/projects/:projectId/boards",
  });

  // Регистрируем роут для задач доски
  app.register(boardTaskRoutes, { prefix: "/api/v1/boards/:boardId/tasks" });

  // Регистрируем роут для операций с конкретной задачей
  app.register(taskRoutes, { prefix: "/api/v1/tasks" });

  // Healthcheck эндпоинт с типизированной схемой ответа
  app.get(
    "/health",
    {
      schema: {
        response: {
          200: z.object({
            success: z.literal(true),
            data: z.object({
              status: z.literal("ok"),
              uptime: z.number(),
              timestamp: z.string(),
            }),
          }),
        },
      },
    },
    async () => {
      return {
        success: true,
        data: {
          status: "ok",
          uptime: process.uptime(),
          timestamp: new Date().toISOString(),
        },
      } as const;
    },
  );

  app.addHook("onClose", async () => {
    await pool.end(); // Закрываем пул соединений при завершении работы сервера
  });

  return app;
}
