export interface ApiResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorPayload;
}

/**
 * Кастомный класс ошибки API для удобного перехвата в TanStack Query и UI
 */
export class AppApiError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly details?: unknown;

  constructor(status: number, error: ApiErrorPayload) {
    super(error.message);
    this.name = "AppApiError";
    this.status = status;
    this.code = error.code;
    this.details = error.details;
  }
}
