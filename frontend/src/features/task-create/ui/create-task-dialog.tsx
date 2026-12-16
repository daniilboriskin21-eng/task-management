import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useBoard } from "@/entities/board";
import { useCreateTask } from "@/entities/task";
import { useUIStore } from "@/shared/stores/ui.store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import {
  createTaskSchema,
  type CreateTaskFormValues,
} from "../model/create-task.schema";

interface CreateTaskDialogProps {
  boardId: string;
}

export function CreateTaskDialog({ boardId }: CreateTaskDialogProps) {
  const open = useUIStore((state) => state.createTaskOpen);
  const defaultColumnId = useUIStore((state) => state.createTaskColumnId);
  const closeModal = useUIStore((state) => state.closeCreateTaskModal);

  const { data: board } = useBoard(boardId);
  const { mutateAsync: createTask, isPending } = useCreateTask(boardId);

  const columns = React.useMemo(() => {
    if (!board?.columns) return [];
    return [...board.columns].sort((a, b) =>
      a.position < b.position ? -1 : a.position > b.position ? 1 : 0,
    );
  }, [board]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTaskFormValues>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      columnId: defaultColumnId || columns[0]?.id || "",
      priority: "none",
      dueDate: "",
    },
  });

  // Сбрасываем форму при каждом открытии, подставляя нужную колонку
  React.useEffect(() => {
    if (open) {
      reset({
        title: "",
        description: "",
        columnId: defaultColumnId || columns[0]?.id || "",
        priority: "none",
        dueDate: "",
      });
    }
  }, [open, defaultColumnId, columns, reset]);

  const onSubmit = async (values: CreateTaskFormValues) => {
    await createTask({
      columnId: values.columnId,
      title: values.title,
      description: values.description || undefined,
      priority: values.priority,
      dueDate: values.dueDate
        ? new Date(`${values.dueDate}T18:00:00Z`).toISOString()
        : undefined,
    });
    closeModal();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) closeModal();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Создать новую задачу</DialogTitle>
          <DialogDescription>
            Заполните детали задачи — она появится в конце выбранной колонки.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
          {/* Заголовок */}
          <div className="space-y-1.5">
            <Input
              {...register("title")}
              placeholder="Что нужно сделать?"
              autoFocus
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* Описание */}
          <div className="space-y-1.5">
            <textarea
              {...register("description")}
              rows={3}
              placeholder="Описание (поддерживается Markdown)..."
              className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none"
            />
          </div>

          {/* Колонка, Приоритет и Дедлайн */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">
                Колонка
              </label>
              <select
                {...register("columnId")}
                className="flex h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {columns.length === 0 ? (
                  <option value="">Нет колонок</option>
                ) : (
                  columns.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.name}
                    </option>
                  ))
                )}
              </select>
              {errors.columnId && (
                <p className="text-xs text-destructive">
                  {errors.columnId.message}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">
                Приоритет
              </label>
              <select
                {...register("priority")}
                className="flex h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="none">Без приоритета</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">
                Дедлайн
              </label>
              <Input
                type="date"
                {...register("dueDate")}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={closeModal}
              disabled={isPending}
            >
              Отмена
            </Button>
            <Button type="submit" disabled={isPending || columns.length === 0}>
              {isPending ? "Создание..." : "Создать задачу"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
