export type TaskPriority = "none" | "low" | "medium" | "high" | "urgent";

export interface Task {
  id: string;
  projectId: string;
  columnId: string;
  number: number;
  title: string;
  description: string | null;
  priority: TaskPriority;
  position: string; // Строковый Lexorank
  dueDate: string | null;
  assigneeId: string | null;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFilters {
  search?: string;
  priority?: TaskPriority[];
  assigneeId?: string;
  tagIds?: string[];
  dueBefore?: string;
}

export interface CreateTaskDto {
  columnId: string;
  title: string;
  description?: string;
  priority?: TaskPriority;
  assigneeId?: string | null;
  dueDate?: string | null;
  position?: string;
}

export interface UpdateTaskDto {
  title?: string;
  description?: string | null;
  priority?: TaskPriority;
  assigneeId?: string | null;
  dueDate?: string | null;
}

export interface MoveTaskDto {
  targetColumnId: string;
  position: string; // Новый рассчитанный ранг Lexorank
}
