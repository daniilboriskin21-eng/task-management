import argon2 from "argon2";
import { eq } from "drizzle-orm";
import { db } from "../../db/index.js";
import { users } from "../../db/schema/index.js";
import {
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from "../../common/errors.js";
import type { LoginInput, RegisterInput, UserResponse } from "./auth.schema.js";

export class AuthService {
  // 1. Хеширование пароля
  static async hashPassword(password: string): Promise<string> {
    return argon2.hash(password);
  }

  // 2. Проверка пароля
  static async verifyPassword(hash: string, plain: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, plain);
    } catch {
      return false;
    }
  }

  // 3. Регистрация нового пользователя
  static async register(input: RegisterInput): Promise<UserResponse> {
    const normalizedEmail = input.email.toLowerCase().trim();

    // Проверяем, свободен ли email
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, normalizedEmail),
    });

    if (existingUser) {
      throw new ConflictError("User with this email already exists");
    }

    const passwordHash = await this.hashPassword(input.password);

    const [newUser] = await db
      .insert(users)
      .values({
        email: normalizedEmail,
        passwordHash,
        name: input.name.trim(),
      })
      .returning();

    if (!newUser) {
      throw new Error("Failed to create user");
    }

    return {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      avatarUrl: newUser.avatarUrl,
      createdAt: newUser.createdAt.toISOString(),
    };
  }

  // 4. Проверка учетных данных при логине
  static async login(input: LoginInput): Promise<UserResponse> {
    const normalizedEmail = input.email.toLowerCase().trim();

    const user = await db.query.users.findFirst({
      where: eq(users.email, normalizedEmail),
    });

    // Если пользователя нет — не говорим об этом клиенту в целях безопасности!
    if (!user) {
      throw new UnauthorizedError("Invalid email or password");
    }

    const isPasswordValid = await this.verifyPassword(
      user.passwordHash,
      input.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedError("Invalid email or password");
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt.toISOString(),
    };
  }

  // 5. Получение профиля по ID (для эндпоинта /me)
  static async getUserById(id: string): Promise<UserResponse> {
    const user = await db.query.users.findFirst({
      where: eq(users.id, id),
    });

    if (!user) {
      throw new NotFoundError("User not found");
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
