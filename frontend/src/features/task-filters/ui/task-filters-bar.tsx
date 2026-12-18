import type * as React from "react";
import { Input } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import type { TaskPriority } from "@/entities/task";
import {
  Search,
  X,
  RotateCcw,
  Flame,
  AlertCircle,
  Signal,
  Minus,
} from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface TaskFiltersBarProps {
  search: string;
  selectedPriorities: TaskPriority[];
  hasActiveFilters: boolean;
  searchInputRef?: React.Ref<HTMLInputElement>;
  onSearchChange: (value: string) => void;
  onPriorityToggle: (priority: TaskPriority) => void;
  onReset: () => void;
}

const priorityOptions: Array<{
  value: TaskPriority;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  activeClass: string;
}> = [
  {
    value: "urgent",
    label: "Urgent",
    icon: Flame,
    activeClass:
      "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  },
  {
    value: "high",
    label: "High",
    icon: AlertCircle,
    activeClass: "bg-orange-500 text-white hover:bg-orange-600",
  },
  {
    value: "medium",
    label: "Medium",
    icon: Signal,
    activeClass: "bg-blue-500 text-white hover:bg-blue-600",
  },
  {
    value: "low",
    label: "Low",
    icon: Minus,
    activeClass:
      "bg-muted-foreground text-background hover:bg-muted-foreground/90",
  },
];

export function TaskFiltersBar({
  search,
  selectedPriorities,
  hasActiveFilters,
  searchInputRef,
  onSearchChange,
  onPriorityToggle,
  onReset,
}: TaskFiltersBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 select-none">
      {/* Левая часть: Поиск и фильтры приоритетов */}
      <div className="flex flex-wrap items-center gap-2 flex-1">
        {/* Инпут поиска */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            ref={searchInputRef}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Фильтр по названию..."
            className="h-8 pl-8 pr-8 text-xs bg-card"
          />
          {search ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 hidden h-4 select-none items-center rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:flex">
              /
            </kbd>
          )}
        </div>

        {/* Кнопки выбора приоритетов */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {priorityOptions.map((opt) => {
            const isSelected = selectedPriorities.includes(opt.value);
            const Icon = opt.icon;

            return (
              <Badge
                key={opt.value}
                variant="outline"
                onClick={() => onPriorityToggle(opt.value)}
                className={cn(
                  "cursor-pointer gap-1 text-[11px] h-7 px-2 font-normal transition-colors",
                  isSelected
                    ? opt.activeClass
                    : "hover:bg-accent text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-3 w-3" />
                <span>{opt.label}</span>
              </Badge>
            );
          })}
        </div>
      </div>

      {/* Правая часть: Кнопка сброса */}
      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="h-8 text-xs text-muted-foreground hover:text-foreground gap-1.5"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Сбросить</span>
        </Button>
      )}
    </div>
  );
}
