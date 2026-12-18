export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  key: string;
  createdAt: string;
}

export interface CreateProjectDto {
  name: string;
  key: string;
}
