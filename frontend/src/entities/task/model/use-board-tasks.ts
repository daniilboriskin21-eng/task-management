import { useQuery } from "@tanstack/react-query";
import { taskApi } from "../api/task.api";
import { taskKeys } from "@/shared/api/query-keys";
import type { Task, TaskFilters } from "./types";

export function useBoardTasks(boardId: string, filters: TaskFilters = {}) {
  return useQuery<Task[]>({
    queryKey: taskKeys.filtered(boardId, filters as Record<string, unknown>),
    queryFn: () => taskApi.getBoardTasks(boardId, filters),
    enabled: Boolean(boardId),
  });
}
