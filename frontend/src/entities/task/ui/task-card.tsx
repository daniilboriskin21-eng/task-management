import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { formatDueDate } from "@/shared/lib/date";
import type { Task } from "../model/types";
import { TaskPriorityBadge } from "./task-priority-badge";
import { Calendar } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface TaskCardProps {
  task: Task;
  projectKey?: string;
  onClick?: () => void;
  className?: string;
}

export function TaskCard({
  task,
  projectKey = "TASK",
  onClick,
  className,
}: TaskCardProps) {
  const dueDateInfo = formatDueDate(task.dueDate);

  return (
    <div
      onClick={onClick}
      className={cn(
        "group relative flex flex-col gap-2 rounded-lg border border-border bg-card p-3 shadow-sm",
        "hover:border-primary/40 hover:shadow-md transition-all duration-150 cursor-pointer select-none",
        className,
      )}
    >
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
