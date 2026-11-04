import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "../config/env.js";
import * as schema from "./schema/index.js";

// Создаем пул соединений с базой данных PostgreSQL
export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 20, // Максимальное количество одновременных соединений в пуле
  idleTimeoutMillis: 30000, // Время ожидания бездействующих соединений (30 секунд)
  connectionTimeoutMillis: 5000, // Время ожидания при установлении соединения (5 секунд)
});

// Экспортируем типизированный клиент Drizzle ORM
export const db = drizzle(pool, { schema });

// Функция для быстрой проверки здоровья подключения к БД
export async function checkDbConnection(): Promise<boolean> {
  try {
    const client = await pool.connect();
    await client.query("SELECT 1"); // Выполняем простой запрос для проверки соединения
    client.release(); // Освобождаем соединение обратно в пул
    return true;
  } catch (error) {
    console.error("Failed to connect to PostgreSQL database:", error);
    return false;
  }
}
