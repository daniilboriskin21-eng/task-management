import type { Column } from "@/entities/board";
import { TaskPriorityBadge, type Task } from "@/entities/task";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { formatDueDate } from "@/shared/lib/date";
import { Calendar, Plus } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface ColumnWithTasks {
  column: Column;
  tasks: Task[];
}

interface BoardListViewProps {
  columnsWithTasks: ColumnWithTasks[];
  projectKey?: string;
  onTaskClick?: (task: Task) => void;
  onAddTaskClick?: (columnId: string) => void;
}

export function BoardListView({
  columnsWithTasks,
  projectKey = "TASK",
  onTaskClick,
  onAddTaskClick,
}: BoardListViewProps) {
  return (
    <div className="space-y-4">
      {columnsWithTasks.map(({ column, tasks }) => (
        <div
          key={column.id}
          className="rounded-xl border border-border bg-card/60 overflow-hidden shadow-sm"
        >
          {/* Шапка группы (колонки) */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-muted/40 border-b border-border/70">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm">{column.name}</span>
              <Badge
                variant="secondary"
                className="px-1.5 py-0 text-xs font-mono"
              >
                {tasks.length}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
              onClick={() => onAddTaskClick?.(column.id)}
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Добавить</span>
            </Button>
          </div>

          {/* Список строк задач */}
          {tasks.length === 0 ? (
            <div className="px-4 py-4 text-xs text-muted-foreground/70">
              В этой колонке пока нет задач
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {tasks.map((task) => {
                const dueDateInfo = formatDueDate(task.dueDate);

                return (
                  <div
                    key={task.id}
                    onClick={() => onTaskClick?.(task)}
                    className="flex items-center justify-between gap-4 px-4 py-2.5 hover:bg-accent/50 transition-colors cursor-pointer select-none"
                  >
                    {/* Левая часть: номер + заголовок */}
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="font-mono text-xs font-semibold text-muted-foreground w-20 shrink-0">
                        {projectKey}-{task.number}
                      </span>
                      <span className="text-sm font-medium truncate">
                        {task.title}
                      </span>
                    </div>

                    {/* Правая часть: приоритет, дедлайн, исполнитель */}
                    <div className="flex items-center gap-3 shrink-0">
                      <TaskPriorityBadge priority={task.priority} />

                      {dueDateInfo && (
                        <div
                          className={cn(
                            "hidden sm:flex items-center gap-1 text-xs font-medium w-20 justify-end",
                            dueDateInfo.isOverdue
                              ? "text-destructive"
                              : "text-muted-foreground",
                          )}
                        >
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          <span>{dueDateInfo.text}</span>
                        </div>
                      )}

                      <div className="w-6 flex justify-end">
                        {task.assigneeId && (
                          <Avatar className="h-5 w-5 border border-border">
                            <AvatarImage src="" />
                            <AvatarFallback className="text-[9px]">
                              U
                            </AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
