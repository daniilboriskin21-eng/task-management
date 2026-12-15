import * as React from "react";
import { useBoard, type Column } from "@/entities/board";
import {
  useBoardTasks,
  useMoveTask,
  type Task,
  type TaskFilters,
} from "@/entities/task";
import {
  DraggableTaskCard,
  DroppableBoardColumn,
  useBoardDnd,
  type TaskMoveResult,
} from "@/features/board-dnd";
import { BoardSkeleton } from "./board-skeleton";
import { BoardListView } from "./board-list-view";
import type { BoardViewMode } from "./board-view-switcher";
import { AlertCircle } from "lucide-react";

interface BoardViewProps {
  boardId: string;
  projectKey?: string;
  filters?: TaskFilters;
  viewMode?: BoardViewMode;
  onTaskClick?: (task: Task) => void;
  onAddTaskClick?: (columnId: string) => void;
  onMoveTask?: (move: TaskMoveResult) => void;
}

function comparePositions(a: { position: string }, b: { position: string }) {
  if (a.position < b.position) return -1;
  if (a.position > b.position) return 1;
  return 0;
}

export function BoardView({
  boardId,
  projectKey = "TASK",
  filters = {},
  viewMode = "kanban",
  onTaskClick,
  onAddTaskClick,
  onMoveTask,
}: BoardViewProps) {
  // 1. Загрузка колонок доски и задач
  const {
    data: board,
    isLoading: isBoardLoading,
    isError: isBoardError,
  } = useBoard(boardId);

  const {
    data: tasks = [],
    isLoading: isTasksLoading,
    isError: isTasksError,
  } = useBoardTasks(boardId, filters);

  // 2. Группировка задач по колонкам и сортировка по Lexorank (position ASC)
  const columnsWithTasks = React.useMemo(() => {
    if (!board?.columns) return [];

    const taskMap = new Map<string, Task[]>();
    for (const task of tasks) {
      const list = taskMap.get(task.columnId) || [];
      list.push(task);
      taskMap.set(task.columnId, list);
    }

    const sortedColumns = [...board.columns].sort(comparePositions);

    return sortedColumns.map((column: Column) => {
      const columnTasks = taskMap.get(column.id) || [];
      const sortedTasks = [...columnTasks].sort(comparePositions);

      return {
        column,
        tasks: sortedTasks,
      };
    });
  }, [board, tasks]);

  const { mutate: moveTask } = useMoveTask(boardId);

  const handleMoveTask = React.useCallback(
    (move: TaskMoveResult) => {
      moveTask({
        taskId: move.taskId,
        targetColumnId: move.targetColumnId,
        position: move.position,
      });
      onMoveTask?.(move);
    },
    [moveTask, onMoveTask],
  );

  // 3. Глобальный монитор Drag-and-Drop
  useBoardDnd({
    columnsWithTasks,
    onMoveTask: handleMoveTask,
  });

  // 4. Состояние загрузки
  if (isBoardLoading || isTasksLoading) {
    return <BoardSkeleton />;
  }

  // 5. Состояние ошибки
  if (isBoardError || isTasksError || !board) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-xl border border-dashed border-border bg-card/30">
        <AlertCircle className="h-10 w-10 text-muted-foreground/60 mb-3" />
        <h3 className="font-semibold text-lg">Не удалось загрузить доску</h3>
        <p className="text-sm text-muted-foreground mt-1 max-w-sm">
          Проверьте подключение к серверу или корректность идентификатора доски.
        </p>
      </div>
    );
  }

  // 6. Представление «Список»
  if (viewMode === "list") {
    return (
      <BoardListView
        columnsWithTasks={columnsWithTasks}
        projectKey={projectKey}
        onTaskClick={onTaskClick}
        onAddTaskClick={onAddTaskClick}
      />
    );
  }

  // 7. Представление «Канбан-доска» с поддержкой DnD
  return (
    <div className="flex items-start gap-5 overflow-x-auto pb-4 pt-1 select-none">
      {columnsWithTasks.map(({ column, tasks: colTasks }) => (
        <DroppableBoardColumn
          key={column.id}
          column={column}
          count={colTasks.length}
          onAddTaskClick={() => onAddTaskClick?.(column.id)}
        >
          {colTasks.length === 0 ? (
            <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-border/60 text-xs text-muted-foreground/60">
              Нет задач
            </div>
          ) : (
            colTasks.map((task) => (
              <DraggableTaskCard
                key={task.id}
                task={task}
                projectKey={projectKey}
                onClick={() => onTaskClick?.(task)}
              />
            ))
          )}
        </DroppableBoardColumn>
      ))}
    </div>
  );
}
