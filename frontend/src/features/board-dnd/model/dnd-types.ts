import type { Task } from "@/entities/task";

export const TASK_DRAG_KEY = Symbol("task-drag");
export const COLUMN_DROP_KEY = Symbol("column-drop");

export interface TaskDragData extends Record<string | symbol, unknown> {
  [TASK_DRAG_KEY]: true;
  task: Task;
}

export interface ColumnDropData extends Record<string | symbol, unknown> {
  [COLUMN_DROP_KEY]: true;
  columnId: string;
}

export function createTaskDragData(task: Task): TaskDragData {
  return {
    [TASK_DRAG_KEY]: true,
    task,
  };
}

export function isTaskDragData(
  data: Record<string | symbol, unknown>,
): data is TaskDragData {
  return data[TASK_DRAG_KEY] === true;
}

export function createColumnDropData(columnId: string): ColumnDropData {
  return {
    [COLUMN_DROP_KEY]: true,
    columnId,
  };
}

export function isColumnDropData(
  data: Record<string | symbol, unknown>,
): data is ColumnDropData {
  return data[COLUMN_DROP_KEY] === true;
}
