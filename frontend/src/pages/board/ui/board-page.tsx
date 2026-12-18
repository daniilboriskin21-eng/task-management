import * as React from "react";
import { useSearchParams } from "react-router-dom";
import { Badge } from "@/shared/ui/badge";
import { CheckCircle2 } from "lucide-react";
import {
  BoardView,
  BoardViewSwitcher,
  type BoardViewMode,
} from "@/widgets/board-view";
import { TaskFiltersBar, useTaskFilters } from "@/features/task-filters";
import { CreateTaskDialog } from "@/features/task-create";
import { TaskDetailModal } from "@/features/task-details";
import { useUIStore } from "@/shared/stores/ui.store";
import { useBoardShortcuts } from "@/shared/lib/use-board-shortcuts";

const DEMO_BOARD_ID = "board-1";

export function BoardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(
    null,
  );
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const viewParam = searchParams.get("view");
  const viewMode: BoardViewMode = viewParam === "list" ? "list" : "kanban";

  const createTaskOpen = useUIStore((state) => state.createTaskOpen);
  const openCreateTaskModal = useUIStore((state) => state.openCreateTaskModal);

  const {
    search,
    selectedPriorities,
    filters,
    hasActiveFilters,
    setSearch,
    togglePriority,
    resetFilters,
  } = useTaskFilters();

  const handleFocusSearch = React.useCallback(() => {
    searchInputRef.current?.focus();
  }, []);

  const handleEscape = React.useCallback(() => {
    if (hasActiveFilters) {
      resetFilters();
    }
  }, [hasActiveFilters, resetFilters]);

  useBoardShortcuts({
    disabled: createTaskOpen || Boolean(selectedTaskId),
    onCreateTask: openCreateTaskModal,
    onFocusSearch: handleFocusSearch,
    onEscape: handleEscape,
  });

  const handleViewChange = (mode: BoardViewMode) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (mode === "kanban") {
          next.delete("view");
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
            Канбан-доска, список задач, Drag-and-Drop, Optimistic UI и шорткаты.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="default" className="gap-1">
            <CheckCircle2 className="h-3 w-3" /> F1–F5: Фронтенд готов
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
            searchInputRef={searchInputRef}
            onSearchChange={setSearch}
            onPriorityToggle={togglePriority}
            onReset={resetFilters}
          />
        </div>
        <BoardViewSwitcher value={viewMode} onChange={handleViewChange} />
      </div>

      {/* Виджет доски */}
      <BoardView
        boardId={DEMO_BOARD_ID}
        projectKey="ENG"
        filters={filters}
        viewMode={viewMode}
        onTaskClick={(task) => setSelectedTaskId(task.id)}
        onAddTaskClick={(columnId) => openCreateTaskModal(columnId)}
      />

      {/* Диалог создания задачи */}
      <CreateTaskDialog boardId={DEMO_BOARD_ID} />

      {/* Детальный просмотр и редактирование задачи */}
      <TaskDetailModal
        boardId={DEMO_BOARD_ID}
        projectKey="ENG"
        taskId={selectedTaskId}
        filters={filters}
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  );
}
