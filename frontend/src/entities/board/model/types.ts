export interface Column {
  id: string;
  boardId: string;
  name: string;
  position: string; // Lexorank
  createdAt: string;
}

export interface BoardSummary {
  id: string;
  projectId: string;
  name: string;
  createdAt: string;
}

export interface Board extends BoardSummary {
  columns: Column[];
  updatedAt?: string;
}
