import { apiClient } from "@/shared/api/api-client";
import type {
  Task,
  TaskFilters,
  CreateTaskDto,
  UpdateTaskDto,
  MoveTaskDto,
} from "../model/types";

export const taskApi = {
  /**
   * Получение списка задач доски с опциональными фильтрами
   */
  getBoardTasks: (boardId: string, filters: TaskFilters = {}) => {
    const params = new URLSearchParams();

    if (filters.search) {
      params.append("search", filters.search);
    }

    if (filters.priority && filters.priority.length > 0) {
      params.append("priority", filters.priority.join(","));
    }

    if (filters.assigneeId) {
      params.append("assigneeId", filters.assigneeId);
    }

    if (filters.dueBefore) {
      params.append("dueBefore", filters.dueBefore);
    }

    const queryString = params.toString();
    const endpoint = `/boards/${boardId}/tasks${queryString ? `?${queryString}` : ""}`;

    return apiClient<Task[]>(endpoint);
  },

  /**
   * Создание новой задачи на доске
   */
  createTask: (boardId: string, dto: CreateTaskDto) =>
    apiClient<Task>(`/boards/${boardId}/tasks`, {
      method: "POST",
      body: dto,
    }),

  /**
   * Частичное обновление задачи
   */
  updateTask: (taskId: string, dto: UpdateTaskDto) =>
    apiClient<Task>(`/tasks/${taskId}`, {
      method: "PATCH",
      body: dto,
    }),

  /**
   * Перемещение задачи между колонками или внутри колонки (DnD Lexorank)
   */
  moveTask: (taskId: string, dto: MoveTaskDto) =>
    apiClient<Task>(`/tasks/${taskId}/move`, {
      method: "PATCH",
      body: dto,
    }),

  /**
   * Удаление задачи
   */
  deleteTask: (taskId: string) =>
    apiClient<{ message: string }>(`/tasks/${taskId}`, {
      method: "DELETE",
    }),
};
