import type * as React from "react";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import type { Column } from "../model/types";
import { Plus, MoreHorizontal, Edit2, Trash2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface BoardColumnProps {
  ref?: React.Ref<HTMLDivElement>;
  column: Column;
  count: number;
  children: React.ReactNode;
  isDraggedOver?: boolean;
  onAddTaskClick?: () => void;
  onEditColumnClick?: () => void;
  onDeleteColumnClick?: () => void;
  className?: string;
}

export function BoardColumn({
  ref,
  column,
  count,
  children,
  isDraggedOver = false,
  onAddTaskClick,
  onEditColumnClick,
  onDeleteColumnClick,
  className,
}: BoardColumnProps) {
  return (
    <div
      ref={ref}
      data-column-name={column.name}
      className={cn(
        "flex flex-col w-80 shrink-0 rounded-xl border border-border bg-card/60 backdrop-blur-sm shadow-sm transition-colors duration-150",
        isDraggedOver &&
          "border-primary/60 bg-primary/5 ring-1 ring-primary/20",
        className,
      )}
    >
      {/* 1. Заголовок колонки */}
      <div className="flex items-center justify-between px-3.5 py-3 border-b border-border/70 select-none">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="font-semibold text-sm text-foreground truncate">
            {column.name}
          </span>
          <Badge variant="secondary" className="px-1.5 py-0 text-xs font-mono">
            {count}
          </Badge>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            onClick={onAddTaskClick}
          >
            <Plus className="h-4 w-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={onEditColumnClick}>
                <Edit2 className="mr-2 h-3.5 w-3.5" /> Переименовать
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                onClick={onDeleteColumnClick}
              >
                <Trash2 className="mr-2 h-3.5 w-3.5" /> Удалить колонку
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* 2. Контейнер карточек с изолированным вертикальным скроллом */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-2.5 max-h-[calc(100vh-230px)] min-h-[150px]">
        {children}
      </div>

      {/* 3. Кнопка быстрого добавления внизу колонки */}
      <div className="p-2 border-t border-border/40">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-xs text-muted-foreground hover:text-foreground"
          onClick={onAddTaskClick}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Добавить задачу</span>
        </Button>
      </div>
    </div>
  );
}
