import {
  type ApiResponse,
  type ApiErrorResponse,
  AppApiError,
} from "@/shared/types/api";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api/v1";

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

/**
 * Универсальный типизированный HTTP-клиент с поддержкой HttpOnly Cookie
 */
export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, headers, ...customConfig } = options;

  const config: RequestInit = {
    method: customConfig.method || (body !== undefined ? "POST" : "GET"),
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    credentials: "include", // Обязательно для передачи JWT из HttpOnly Cookie
    ...customConfig,
  };

  if (body !== undefined) {
    config.body = JSON.stringify(body);
  }

  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const response = await fetch(url, config);

  // Обработка ответа без тела (204 No Content)
  if (response.status === 204) {
    return null as T;
  }

  let data: ApiResponse<T> | ApiErrorResponse;

  try {
    data = await response.json();
  } catch {
    throw new AppApiError(response.status, {
      code: "NETWORK_OR_PARSING_ERROR",
      message: "Не удалось разобрать ответ от сервера",
    });
  }

  if (!response.ok || !data.success) {
    const errorPayload =
      "error" in data
        ? data.error
        : {
            code: "HTTP_ERROR",
            message: response.statusText || "Неизвестная ошибка сервера",
          };

    throw new AppApiError(response.status, errorPayload);
  }

  return data.data;
}
