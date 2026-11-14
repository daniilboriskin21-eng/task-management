import { QueryClient } from "@tanstack/react-query";
import { AppApiError } from "@/shared/types/api";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2, // 2 минуты кэш считается свежим
      gcTime: 1000 * 60 * 10, // 10 минут неиспользуемые данные хранятся в памяти
      refetchOnWindowFocus: false, // Отключаем рефетч при фокусе вкладки (защита для DnD)
      retry: (failureCount, error) => {
        // Не повторяем запросы, если сервер явно вернул 401 (нет прав), 403 или 404
        if (
          error instanceof AppApiError &&
          (error.status === 401 || error.status === 403 || error.status === 404)
        ) {
          return false;
        }
        return failureCount < 2;
      },
    },
    mutations: {
      retry: false, // Мутации (POST/PATCH/DELETE) не повторяем во избежание дублирования данных
    },
  },
});
