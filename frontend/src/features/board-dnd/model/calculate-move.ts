import { extractClosestEdge } from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";
import type { Column } from "@/entities/board";
import type { Task } from "@/entities/task";
import { calculateRankForInsert } from "@/shared/lib/lexorank";
import { isColumnDropData, isTaskDragData } from "./dnd-types";

export interface ColumnWithTasks {
  column: Column;
  tasks: Task[];
}

export interface TaskMoveResult {
  taskId: string;
  targetColumnId: string;
  position: string;
}

/**
 * Вычисляет целевую колонку и новый строковый ранг Lexorank по итогам Drag-and-Drop.
 * Возвращает null, если карточка сброшена мимо или позиция визуально не изменилась.
 */
export function calculateTaskMove(
  sourceTask: Task,
  dropTargets: readonly { data: Record<string | symbol, unknown> }[],
  columnsWithTasks: readonly ColumnWithTasks[],
): TaskMoveResult | null {
  const innerTarget = dropTargets[0];
  if (!innerTarget) return null;

  // Целевая колонка: либо dropTargets[0] (пустое место), либо dropTargets[1] (родитель карточки)
  const columnTarget = dropTargets.find((target) =>
    isColumnDropData(target.data),
  );

  let targetColumnId: string | null = null;
  if (columnTarget && isColumnDropData(columnTarget.data)) {
    targetColumnId = columnTarget.data.columnId;
  } else if (isTaskDragData(innerTarget.data)) {
    targetColumnId = innerTarget.data.task.columnId;
  }

  if (!targetColumnId) return null;

  const targetColumnEntry = columnsWithTasks.find(
    (entry) => entry.column.id === targetColumnId,
  );
  if (!targetColumnEntry) return null;

  const originalIndex = targetColumnEntry.tasks.findIndex(
    (t) => t.id === sourceTask.id,
  );
  // Убираем перетаскиваемую задачу из списка, чтобы индексы соседей не смещались
  const tasksWithoutSource = targetColumnEntry.tasks.filter(
    (t) => t.id !== sourceTask.id,
  );

  let insertIndex = tasksWithoutSource.length;

  // Если бросили на конкретную карточку — вставляем выше или ниже неё
  if (isTaskDragData(innerTarget.data)) {
    const hoveredTask = innerTarget.data.task;
    const hoveredIndex = tasksWithoutSource.findIndex(
      (t) => t.id === hoveredTask.id,
    );

    if (hoveredIndex !== -1) {
      const closestEdge = extractClosestEdge(innerTarget.data);
      insertIndex = closestEdge === "bottom" ? hoveredIndex + 1 : hoveredIndex;
    }
  }

  // Если карточка осталась в той же колонке и на той же позиции — ничего не менялось
  if (sourceTask.columnId === targetColumnId && originalIndex === insertIndex) {
    return null;
  }

  const newPosition = calculateRankForInsert(tasksWithoutSource, insertIndex);

  return {
    taskId: sourceTask.id,
    targetColumnId,
    position: newPosition,
  };
}
