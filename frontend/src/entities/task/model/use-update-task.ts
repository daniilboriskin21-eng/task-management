import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { taskApi } from "../api/task.api";
import { taskKeys } from "@/shared/api/query-keys";
import type { Task, UpdateTaskDto } from "./types";

interface UpdateTaskVariables {
  taskId: string;
  dto: UpdateTaskDto;
}

export function useUpdateTask(boardId: string) {
  const queryClient = useQueryClient();

  return useMutation<Task, Error, UpdateTaskVariables>({
    mutationFn: ({ taskId, dto }) => taskApi.updateTask(taskId, dto),
    onSuccess: (updatedTask) => {
      queryClient.setQueriesData<Task[]>(
        { queryKey: taskKeys.board(boardId) },
        (oldTasks) => {
          if (!oldTasks) return oldTasks;
          return oldTasks.map((t) =>
            t.id === updatedTask.id ? { ...t, ...updatedTask } : t,
          );
        },
      );
      queryClient.invalidateQueries({ queryKey: taskKeys.board(boardId) });
    },
    onError: (error) => {
      toast.error("Не удалось обновить задачу", {
        description: error.message || "Изменения не сохранены.",
      });
    },
  });
}
