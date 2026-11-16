import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/auth.api";
import { authKeys } from "@/shared/api/query-keys";
import type { LoginDto, RegisterDto, User } from "./types";

export function useAuth() {
  const queryClient = useQueryClient();

  // 1. Запрос текущей сессии
  const {
    data: user,
    isLoading,
    isError,
    error,
  } = useQuery<User>({
    queryKey: authKeys.me(),
    queryFn: authApi.getMe,
    staleTime: 1000 * 60 * 15, // Профиль пользователя считаем свежим 15 минут
    retry: false, // Если 401 — не повторяем запрос!
  });

  // 2. Мутация логина
  const loginMutation = useMutation({
    mutationFn: (dto: LoginDto) => authApi.login(dto),
    onSuccess: (loggedUser) => {
      queryClient.setQueryData(authKeys.me(), loggedUser);
    },
  });

  // 3. Мутация регистрации
  const registerMutation = useMutation({
    mutationFn: (dto: RegisterDto) => authApi.register(dto),
    onSuccess: (registeredUser) => {
      queryClient.setQueryData(authKeys.me(), registeredUser);
    },
  });

  // 4. Мутация выхода
  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      queryClient.setQueryData(authKeys.me(), null);
      queryClient.clear(); // Сбрасываем весь кэш досок и задач чужого аккаунта
    },
  });

  return {
    user: user ?? null,
    isLoading,
    isError,
    error,
    isAuthenticated: Boolean(user),
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  };
}
