import * as React from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useWorkspaces, useCreateWorkspace } from "@/entities/workspace";
import { useWorkspaceProjects, useCreateProject } from "@/entities/project";
import { useBoard, useProjectBoards } from "@/entities/board";
import {
  BoardSkeleton,
  BoardView,
  BoardViewSwitcher,
  type BoardViewMode,
} from "@/widgets/board-view";
import { TaskFiltersBar, useTaskFilters } from "@/features/task-filters";
import { CreateTaskDialog } from "@/features/task-create";
import { TaskDetailModal } from "@/features/task-details";
import { useUIStore } from "@/shared/stores/ui.store";
import { useBoardShortcuts } from "@/shared/lib/use-board-shortcuts";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { CheckCircle2, FolderPlus, Plus } from "lucide-react";

export function BoardPage() {
  const navigate = useNavigate();
  const { boardId: routeBoardId } = useParams<{ boardId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(
    null,
  );
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const viewParam = searchParams.get("view");
  const viewMode: BoardViewMode = viewParam === "list" ? "list" : "kanban";

  const createTaskOpen = useUIStore((state) => state.createTaskOpen);
  const openCreateTaskModal = useUIStore((state) => state.openCreateTaskModal);
  const activeWorkspaceId = useUIStore((state) => state.activeWorkspaceId);
  const setActiveWorkspaceId = useUIStore(
    (state) => state.setActiveWorkspaceId,
  );

  // 1. Загружаем воркспейсы -> проекты -> доски
  const { data: workspaces = [], isLoading: isWorkspacesLoading } =
    useWorkspaces();
  const activeWorkspace =
    workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0] ?? null;

  const { data: projects = [], isLoading: isProjectsLoading } =
    useWorkspaceProjects(activeWorkspace?.id ?? "");
  const firstProject = projects[0] ?? null;

  const { data: boards = [], isLoading: isBoardsLoading } = useProjectBoards(
    firstProject?.id ?? "",
  );

  const resolvedBoardId = routeBoardId ?? boards[0]?.id ?? "";
  const { data: activeBoard } = useBoard(resolvedBoardId);

  const currentProject =
    projects.find((p) => p.id === activeBoard?.projectId) ?? firstProject;
  const projectKey = currentProject?.key ?? "DEV";

  const { mutateAsync: createWorkspace, isPending: isCreatingWs } =
    useCreateWorkspace();
  const { mutateAsync: createProject, isPending: isCreatingProject } =
    useCreateProject(activeWorkspace?.id ?? "");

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
    disabled: !resolvedBoardId || createTaskOpen || Boolean(selectedTaskId),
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

  // Быстрый старт для нового пользователя без воркспейса/проекта
  const handleQuickStart = async () => {
    let wsId = activeWorkspace?.id;
    if (!wsId) {
      const ws = await createWorkspace({ name: "My Workspace" });
      wsId = ws.id;
      setActiveWorkspaceId(ws.id);
    }

    if (activeWorkspace?.id === wsId) {
      await createProject({ name: "Main Project", key: "TASK" });
      navigate("/");
    }
  };

  const isResolvingInitialBoard =
    !routeBoardId &&
    (isWorkspacesLoading ||
      (Boolean(activeWorkspace) && isProjectsLoading) ||
      (Boolean(firstProject) && isBoardsLoading));

  if (isResolvingInitialBoard) {
    return <BoardSkeleton />;
  }

  // Пустое состояние для нового аккаунта
  if (!resolvedBoardId) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/30 p-12 text-center max-w-xl mx-auto mt-12">
        <FolderPlus className="h-10 w-10 text-muted-foreground/70 mb-4" />
        <h2 className="text-xl font-bold tracking-tight">
          {activeWorkspace
            ? "В этом пространстве пока нет проектов"
            : "Добро пожаловать в Taskflow"}
        </h2>
        <p className="text-sm text-muted-foreground mt-2 max-w-md">
          {activeWorkspace
            ? "Создайте первый проект — для него автоматически появится Канбан-доска с колонками To Do, In Progress и Done."
            : "Создайте рабочее пространство, чтобы начать управлять проектами и задачами."}
        </p>
        <Button
          className="mt-6 gap-2"
          onClick={handleQuickStart}
          disabled={isCreatingWs || isCreatingProject}
        >
          <Plus className="h-4 w-4" />
          <span>
            {activeWorkspace
              ? "Создать проект Main Project"
              : "Создать рабочее пространство"}
          </span>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {activeBoard?.name ?? "Канбан-доска"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {activeWorkspace?.name ?? "Workspace"}
            {currentProject ? ` · ${currentProject.name} (${projectKey})` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="default" className="gap-1">
            <CheckCircle2 className="h-3 w-3" /> Live API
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
        boardId={resolvedBoardId}
        projectKey={projectKey}
        filters={filters}
        viewMode={viewMode}
        onTaskClick={(task) => setSelectedTaskId(task.id)}
        onAddTaskClick={(columnId) => openCreateTaskModal(columnId)}
      />

      {/* Диалог создания задачи */}
      <CreateTaskDialog boardId={resolvedBoardId} />

      {/* Детальный просмотр и редактирование задачи */}
      <TaskDetailModal
        boardId={resolvedBoardId}
        projectKey={projectKey}
        taskId={selectedTaskId}
        filters={filters}
        onClose={() => setSelectedTaskId(null)}
      />
    </div>
  );
}
