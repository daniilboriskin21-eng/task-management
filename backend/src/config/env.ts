import "dotenv/config";
import { z } from "zod";

// 1. Описываем схему валидации переменных окружения
const envSchema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid connection URL"),
  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET must be at least 32 characters long"),
  CORS_ORIGIN: z.string().default("http://localhost:5137"),
});

// 2. Валидируем process.env через SafeParse
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:");
  console.error(JSON.stringify(parsed.error.format(), null, 2));
  throw new Error("Invalid environment variables");
}

// 3. Экспортируем типизированный конфиг и его тип
export const env = parsed.data;
export type Env = z.infer<typeof envSchema>;
