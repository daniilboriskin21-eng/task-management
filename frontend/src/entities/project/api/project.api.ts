import { apiClient } from "@/shared/api/api-client";
import type { CreateProjectDto, Project } from "../model/types";

export const projectApi = {
  getWorkspaceProjects: (workspaceId: string) =>
    apiClient<Project[]>(`/workspaces/${workspaceId}/projects`),

  createProject: (workspaceId: string, dto: CreateProjectDto) =>
    apiClient<Project>(`/workspaces/${workspaceId}/projects`, {
      method: "POST",
      body: dto,
    }),
};
