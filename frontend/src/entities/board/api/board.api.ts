import { apiClient } from "@/shared/api/api-client";
import type { Board, Column } from "../model/types";

export const boardApi = {
  /**
   * Получение детальной информации о доске со списком колонок
   */
  getBoard: (boardId: string) => apiClient<Board>(`/boards/${boardId}`),

  /**
   * Создание новой колонки на доске
   */
  createColumn: (boardId: string, name: string, position: string) =>
    apiClient<Column>(`/boards/${boardId}/columns`, {
      method: "POST",
      body: { name, position },
    }),

  /**
   * Перемещение колонки (Lexorank)
   */
  moveColumn: (columnId: string, position: string) =>
    apiClient<Column>(`/columns/${columnId}/move`, {
      method: "PATCH",
      body: { position },
    }),
};
