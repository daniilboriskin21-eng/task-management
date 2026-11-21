export interface Column {
  id: string;
  boardId: string;
  name: string;
  position: string; // Lexorank
  createdAt: string;
}

export interface Board {
  id: string;
  projectId: string;
  name: string;
  columns: Column[];
  createdAt: string;
  updatedAt: string;
}
