import type * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { formatDueDate } from "@/shared/lib/date";
import type { Task } from "../model/types";
import { TaskPriorityBadge } from "./task-priority-badge";
import { Calendar } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface TaskCardProps {
  ref?: React.Ref<HTMLDivElement>;
  task: Task;
  projectKey?: string;
  isDragging?: boolean;
  closestEdge?: "top" | "bottom" | null;
  onClick?: () => void;
  className?: string;
}

export function TaskCard({
  ref,
  task,
  projectKey = "TASK",
  isDragging = false,
  closestEdge = null,
  onClick,
  className,
}: TaskCardProps) {
  const dueDateInfo = formatDueDate(task.dueDate);

  return (
    <div
      ref={ref}
      data-task-title={task.title}
      onClick={onClick}
      className={cn(
        "group relative flex flex-col gap-2 rounded-lg border border-border bg-card p-3 shadow-sm",
        "hover:border-primary/40 hover:shadow-md transition-all duration-150 cursor-grab active:cursor-grabbing select-none",
        isDragging && "opacity-40 scale-[0.98]",
        className,
      )}
    >
      {/* Визуальный Drop-индикатор сверху или снизу карточки */}
      {closestEdge && (
        <div
          className={cn(
            "pointer-events-none absolute left-0 right-0 z-10 h-0.5 bg-primary",
            closestEdge === "top" ? "-top-1.5" : "-bottom-1.5",
          )}
        >
          <div className="absolute -left-1 -top-[3px] h-2 w-2 rounded-full border-2 border-primary bg-background" />
        </div>
      )}

      {/* 1. Верхняя строка: Код задачи и Бейдж приоритета */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
          {projectKey}-{task.number}
        </span>
        <TaskPriorityBadge priority={task.priority} />
      </div>

      {/* 2. Заголовок задачи */}
      <h4 className="font-medium text-sm text-card-foreground leading-snug line-clamp-2">
        {task.title}
      </h4>

      {/* 3. Описание задачи (если есть) */}
      {task.description && (
        <p className="text-xs text-muted-foreground line-clamp-1">
          {task.description}
        </p>
      )}

      {/* 4. Нижняя строка: Дедлайн и Аватарка исполнителя */}
      <div className="flex items-center justify-between pt-1 border-t border-border/40 mt-1">
        {dueDateInfo ? (
          <div
            className={cn(
              "flex items-center gap-1 text-[11px] font-medium",
              dueDateInfo.isOverdue
                ? "text-destructive"
                : "text-muted-foreground",
            )}
          >
            <Calendar className="h-3 w-3" />
            <span>{dueDateInfo.text}</span>
          </div>
        ) : (
          <div />
        )}

        {task.assigneeId && (
          <Avatar className="h-5 w-5 border border-border">
            <AvatarImage src="" />
            <AvatarFallback className="text-[9px]">U</AvatarFallback>
          </Avatar>
        )}
      </div>
    </div>
  );
}
