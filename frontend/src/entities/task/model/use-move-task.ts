import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { taskApi } from "../api/task.api";
import { taskKeys } from "@/shared/api/query-keys";
import type { Task } from "./types";

interface MoveTaskVariables {
  taskId: string;
  targetColumnId: string;
  position: string;
}

interface MoveTaskContext {
  previousQueries: Array<[QueryKey, Task[] | undefined]>;
}

export function useMoveTask(boardId: string) {
  const queryClient = useQueryClient();

  return useMutation<Task, Error, MoveTaskVariables, MoveTaskContext>({
    mutationFn: ({ taskId, targetColumnId, position }) =>
      taskApi.moveTask(taskId, { targetColumnId, position }),

    // 1. Оптимистичное обновление кэша ДО ответа сервера
    onMutate: async ({ taskId, targetColumnId, position }) => {
      const boardTasksKey = taskKeys.board(boardId);

      // Отменяем активные запросы, чтобы запоздавший ответ не перетёр перемещение
      await queryClient.cancelQueries({ queryKey: boardTasksKey });

      // Снимаем слепок всех кэшей задач этой доски (включая отфильтрованные)
      const previousQueries = queryClient.getQueriesData<Task[]>({
        queryKey: boardTasksKey,
      });

      // Мгновенно перемещаем карточку и обновляем её ранг в кэше
      queryClient.setQueriesData<Task[]>(
        { queryKey: boardTasksKey },
        (oldTasks) => {
          if (!oldTasks) return oldTasks;
          return oldTasks.map((task) =>
            task.id === taskId
              ? { ...task, columnId: targetColumnId, position }
              : task,
          );
        },
      );

      return { previousQueries };
    },

    // 2. Откат кэша и уведомление при ошибке сети или сервера
    onError: (error, _variables, context) => {
      if (context?.previousQueries) {
        for (const [queryKey, data] of context.previousQueries) {
          queryClient.setQueryData(queryKey, data);
        }
      }

      toast.error("Не удалось переместить задачу", {
        description:
          error.message ||
          "Проверьте подключение к серверу и попробуйте снова.",
      });
    },

    // 3. Фоновая синхронизация с сервером после завершения мутации
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: taskKeys.board(boardId),
      });
    },
  });
}
