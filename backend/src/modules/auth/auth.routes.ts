import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from "zod";
import { env } from "../../config/env.js";
import { AuthService } from "./auth.service.js";
import {
  loginSchema,
  registerSchema,
  userResponseSchema,
} from "./auth.schema.js";
import { authenticate } from "../../common/guards.js";
import { request } from "node:http";

// Общие настройки безопасности для сессионной куки
const COOKIE_OPTIONS = {
  path: "/",
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 7 * 24 * 60 * 60, // 7 дней (в секундах)
};

export const authRoutes: FastifyPluginAsyncZod = async (app) => {
  // 1. Регистрация нового пользователя
  app.post(
    "/register",
    {
      schema: {
        body: registerSchema,
        response: {
          201: z.object({
            success: z.literal(true),
            data: userResponseSchema,
          }),
        },
      },
    },
    async (request, reply) => {
      const user = await AuthService.register(request.body);

      // Генерируем JWT токен
      const token = app.jwt.sign(
        { id: user.id, email: user.email },
        { expiresIn: "7d" },
      );

      // Устанавливаем защищенную куку
      reply.setCookie("token", token, COOKIE_OPTIONS);

      return reply.status(201).send({
        success: true as const,
        data: user,
      });
    },
  );

  // 2. Вход (Логин)
  app.post(
    "/login",
    {
      schema: {
        body: loginSchema,
        response: {
          200: z.object({
            success: z.literal(true),
            data: userResponseSchema,
          }),
        },
      },
    },
    async (request, reply) => {
      const user = await AuthService.login(request.body);

      // Генерируем JWT токен
      const token = app.jwt.sign(
        { id: user.id, email: user.email },
        { expiresIn: "7d" },
      );

      reply.setCookie("token", token, COOKIE_OPTIONS);

      return reply.status(200).send({
        success: true as const,
        data: user,
      });
    },
  );

  // 3. Выход из системы (Logout)
  app.post(
    "/logout",
    {
      schema: {
        response: {
          200: z.object({
            success: z.literal(true),
            data: z.object({
              message: z.string(),
            }),
          }),
        },
      },
    },
    async (_request, reply) => {
      // Очищаем куку сессии
      reply.clearCookie("token", {
        path: "/",
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "lax",
      });

      return reply.status(200).send({
        success: true as const,
        data: {
          message: "Logged out successfully",
        },
      });
    },
  );

  // 4. Получение профиля текущего пользователя (Сессия)
  app.get(
    "/me",
    {
      preHandler: [authenticate],
      schema: {
        response: {
          200: z.object({
            success: z.literal(true),
            data: userResponseSchema,
          }),
        },
      },
    },
    async (request) => {
      // request.user гарантированно существует благодаря preHandler хуку authenticate
      const user = await AuthService.getUserById(request.user.id);

      return {
        success: true as const,
        data: user,
      };
    },
  );
};
