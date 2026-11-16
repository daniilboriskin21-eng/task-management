import { apiClient } from "@/shared/api/api-client";
import type { User, LoginDto, RegisterDto } from "../model/types";

export const authApi = {
  /**
   * Получение профиля текущего авторизованного пользователя (проверка сессии)
   */
  getMe: () => apiClient<User>("/auth/me"),

  /**
   * Вход по email и паролю (сервер выставляет HttpOnly Cookie)
   */
  login: (dto: LoginDto) =>
    apiClient<User>("/auth/login", {
      method: "POST",
      body: dto,
    }),

  /**
   * Регистрация нового аккаунта
   */
  register: (dto: RegisterDto) =>
    apiClient<User>("/auth/register", {
      method: "POST",
      body: dto,
    }),

  /**
   * Выход из системы (сервер очищает куку)
   */
  logout: () =>
    apiClient<{ message: string }>("/auth/logout", {
      method: "POST",
    }),
};
