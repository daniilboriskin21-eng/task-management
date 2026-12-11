import { Badge } from "@/shared/ui/badge";
import { CheckCircle2, Clock } from "lucide-react";
import { BoardView } from "@/widgets/board-view";
import { TaskFiltersBar, useTaskFilters } from "@/features/task-filters";

export function BoardPage() {
  const {
    search,
    selectedPriorities,
    filters,
    hasActiveFilters,
    setSearch,
    togglePriority,
    resetFilters,
  } = useTaskFilters();

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Sprint 1: Инфраструктура & Сеть
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Канбан-доска, синхронизация фильтров с URL и сессия через Cookie.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="default" className="gap-1">
            <CheckCircle2 className="h-3 w-3" /> F1 & F2: Завершены
          </Badge>
          <Badge variant="secondary" className="gap-1">
            <Clock className="h-3 w-3" /> F3: Фильтры подключены
          </Badge>
        </div>
      </div>

      {/* Панель фильтров: поиск и приоритеты */}
      <TaskFiltersBar
        search={search}
        selectedPriorities={selectedPriorities}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={setSearch}
        onPriorityToggle={togglePriority}
        onReset={resetFilters}
      />

      {/* Виджет доски со скелетонами и фильтрами */}
      <BoardView boardId="board-1" projectKey="ENG" filters={filters} />
    </div>
  );
}