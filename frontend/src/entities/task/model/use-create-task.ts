import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { taskApi } from "../api/task.api";
import { taskKeys } from "@/shared/api/query-keys";
import type { CreateTaskDto, Task } from "./types";

export function useCreateTask(boardId: string) {
  const queryClient = useQueryClient();

  return useMutation<Task, Error, CreateTaskDto>({
    mutationFn: (dto) => taskApi.createTask(boardId, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.board(boardId) });
      toast.success("Задача создана");
    },
    onError: (error) => {
      toast.error("Не удалось создать задачу", {
        description: error.message || "Попробуйте повторить позже.",
      });
    },
  });
}
