import * as React from "react";
import { useBoard } from "@/entities/board";
import {
  useBoardTasks,
  useUpdateTask,
  useDeleteTask,
  useMoveTask,
  TaskPriorityBadge,
  type Task,
  type TaskFilters,
  type TaskPriority,
} from "@/entities/task";
import { calculateRankForInsert } from "@/shared/lib/lexorank";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Trash2, Calendar, Layers, Flag } from "lucide-react";

interface TaskDetailModalProps {
  boardId: string;
  projectKey?: string;
  taskId: string | null;
  filters?: TaskFilters;
  onClose: () => void;
}

export function TaskDetailModal({
  boardId,
  projectKey = "ENG",
  taskId,
  filters = {},
  onClose,
}: TaskDetailModalProps) {
  const { data: tasks = [] } = useBoardTasks(boardId, filters);
  const task = React.useMemo(
    () => (taskId ? (tasks.find((t) => t.id === taskId) ?? null) : null),
    [taskId, tasks],
  );

  return (
    <Dialog
      open={Boolean(task)}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      {task && (
        <TaskDetailContent
          key={task.id}
          boardId={boardId}
          projectKey={projectKey}
          task={task}
          allTasks={tasks}
          onClose={onClose}
        />
      )}
    </Dialog>
  );
}

interface TaskDetailContentProps {
  boardId: string;
  projectKey: string;
  task: Task;
  allTasks: Task[];
  onClose: () => void;
}

function TaskDetailContent({
  boardId,
  projectKey,
  task,
  allTasks,
  onClose,
}: TaskDetailContentProps) {
  const { data: board } = useBoard(boardId);
  const { mutate: updateTask, isPending: isUpdating } = useUpdateTask(boardId);
  const { mutate: moveTask, isPending: isMoving } = useMoveTask(boardId);
  const { mutateAsync: deleteTask, isPending: isDeleting } =
    useDeleteTask(boardId);

  const [title, setTitle] = React.useState(task.title);
  const [description, setDescription] = React.useState(task.description ?? "");
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  const columns = React.useMemo(() => {
    if (!board?.columns) return [];
    return [...board.columns].sort((a, b) =>
      a.position < b.position ? -1 : a.position > b.position ? 1 : 0,
    );
  }, [board]);

  const handleTitleCommit = () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setTitle(task.title); // Не разрешаем оставить пустой заголовок
      return;
    }
    if (trimmed !== task.title) {
      updateTask({ taskId: task.id, dto: { title: trimmed } });
    }
  };

  const handleDescriptionCommit = () => {
    const trimmed = description.trim();
    const current = task.description ?? "";
    if (trimmed !== current) {
      updateTask({
        taskId: task.id,
        dto: { description: trimmed || null },
      });
    }
  };

  const handleColumnChange = (targetColumnId: string) => {
    if (targetColumnId === task.columnId) return;

    const targetTasks = allTasks
      .filter((t) => t.columnId === targetColumnId && t.id !== task.id)
      .sort((a, b) =>
        a.position < b.position ? -1 : a.position > b.position ? 1 : 0,
      );

    const newPosition = calculateRankForInsert(targetTasks, targetTasks.length);
    moveTask({
      taskId: task.id,
      targetColumnId,
      position: newPosition,
    });
  };

  const handlePriorityChange = (priority: TaskPriority) => {
    if (priority === task.priority) return;
    updateTask({ taskId: task.id, dto: { priority } });
  };

  const handleDueDateChange = (dateStr: string) => {
    const dueDate = dateStr
      ? new Date(`${dateStr}T18:00:00Z`).toISOString()
      : null;
    updateTask({ taskId: task.id, dto: { dueDate } });
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    await deleteTask(task.id);
    onClose();
  };

  const dueDateValue = task.dueDate ? task.dueDate.slice(0, 10) : "";
  const isBusy = isUpdating || isMoving || isDeleting;

  return (
    <DialogContent className="sm:max-w-2xl">
      <DialogHeader className="flex flex-row items-center justify-between pr-8 space-y-0">
        <div className="flex items-center gap-2.5">
          <DialogTitle className="font-mono text-sm font-semibold text-muted-foreground">
            {projectKey}-{task.number}
          </DialogTitle>
          <TaskPriorityBadge priority={task.priority} />
        </div>

        <Button
          type="button"
          variant={confirmDelete ? "destructive" : "ghost"}
          size="sm"
          disabled={isDeleting}
          onClick={handleDelete}
          onBlur={() => setConfirmDelete(false)}
          className="h-8 text-xs gap-1.5"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>{confirmDelete ? "Подтвердить удаление" : "Удалить"}</span>
        </Button>
      </DialogHeader>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        {/* Левая часть: Инлайн-заголовок и описание */}
        <div className="md:col-span-2 space-y-4">
          <div className="space-y-1">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleTitleCommit}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.currentTarget.blur();
                }
              }}
              className="border-transparent bg-transparent px-2 -mx-2 text-lg font-bold shadow-none hover:border-border focus-visible:border-input focus-visible:bg-card"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">
              Описание
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={handleDescriptionCommit}
              rows={7}
              placeholder="Добавьте подробности, чек-лист или ссылки (сохраняется автоматически)..."
              className="flex w-full rounded-md border border-input bg-card/50 px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-y"
            />
          </div>
        </div>

        {/* Правая панель: Атрибуты задачи */}
        <div className="space-y-4 rounded-lg border border-border bg-muted/20 p-3.5 h-fit">
          {/* Статус / Колонка */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Layers className="h-3.5 w-3.5" />
              <span>Статус</span>
            </label>
            <select
              value={task.columnId}
              disabled={isBusy}
              onChange={(e) => handleColumnChange(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {columns.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>

          {/* Приоритет */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Flag className="h-3.5 w-3.5" />
              <span>Приоритет</span>
            </label>
            <select
              value={task.priority}
              disabled={isBusy}
              onChange={(e) =>
                handlePriorityChange(e.target.value as TaskPriority)
              }
              className="flex h-9 w-full rounded-md border border-input bg-card px-2.5 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="none">Без приоритета</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          {/* Дедлайн */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>Дедлайн</span>
            </label>
            <Input
              type="date"
              value={dueDateValue}
              disabled={isBusy}
              onChange={(e) => handleDueDateChange(e.target.value)}
              className="h-9 text-xs bg-card"
            />
          </div>

          {/* Служебная информация */}
          <div className="pt-2 border-t border-border/60 text-[11px] text-muted-foreground space-y-1">
            <div>
              Создана:{" "}
              {new Date(task.createdAt).toLocaleDateString("ru-RU", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </div>
            <div>
              Обновлена:{" "}
              {new Date(task.updatedAt).toLocaleDateString("ru-RU", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        </div>
      </div>
    </DialogContent>
  );
}
