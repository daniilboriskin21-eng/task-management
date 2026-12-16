import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { taskApi } from "../api/task.api";
import { taskKeys } from "@/shared/api/query-keys";
import type { Task } from "./types";

export function useDeleteTask(boardId: string) {
  const queryClient = useQueryClient();

  return useMutation<{ message: string }, Error, string>({
    mutationFn: (taskId) => taskApi.deleteTask(taskId),
    onSuccess: (_res, deletedTaskId) => {
      queryClient.setQueriesData<Task[]>(
        { queryKey: taskKeys.board(boardId) },
        (oldTasks) => oldTasks?.filter((t) => t.id !== deletedTaskId),
      );
      queryClient.invalidateQueries({ queryKey: taskKeys.board(boardId) });
      toast.success("Задача удалена");
    },
    onError: (error) => {
      toast.error("Не удалось удалить задачу", {
        description: error.message || "Попробуйте повторить позже.",
      });
    },
  });
}
