import { useSearchParams } from "react-router-dom";
import { Badge } from "@/shared/ui/badge";
import { CheckCircle2 } from "lucide-react";
import {
  BoardView,
  BoardViewSwitcher,
  type BoardViewMode,
} from "@/widgets/board-view";
import { TaskFiltersBar, useTaskFilters } from "@/features/task-filters";

export function BoardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const viewParam = searchParams.get("view");
  const viewMode: BoardViewMode = viewParam === "list" ? "list" : "kanban";

  const {
    search,
    selectedPriorities,
    filters,
    hasActiveFilters,
    setSearch,
    togglePriority,
    resetFilters,
  } = useTaskFilters();

  const handleViewChange = (mode: BoardViewMode) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (mode === "kanban") {
          next.delete("view"); // kanban — режим по умолчанию, держим URL чистым
        } else {
          next.set("view", mode);
        }
        return next;
      },
      { replace: true },
    );
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Sprint 1: Инфраструктура & Сеть
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Канбан-доска, список задач, URL-фильтры и сессия через Cookie.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="default" className="gap-1">
            <CheckCircle2 className="h-3 w-3" /> F1–F3: Готово к DnD
          </Badge>
        </div>
      </div>

      {/* Панель управления: Фильтры слева + Переключатель Kanban/List справа */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex-1">
          <TaskFiltersBar
            search={search}
            selectedPriorities={selectedPriorities}
            hasActiveFilters={hasActiveFilters}
            onSearchChange={setSearch}
            onPriorityToggle={togglePriority}
            onReset={resetFilters}
          />
        </div>
        <BoardViewSwitcher value={viewMode} onChange={handleViewChange} />
      </div>

      {/* Виджет доски (Kanban или List в зависимости от viewMode) */}
      <BoardView
        boardId="board-1"
        projectKey="ENG"
        filters={filters}
        viewMode={viewMode}
      />
    </div>
  );
}
