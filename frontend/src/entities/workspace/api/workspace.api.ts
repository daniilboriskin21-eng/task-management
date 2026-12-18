import { apiClient } from "@/shared/api/api-client";
import type { CreateWorkspaceDto, Workspace } from "../model/types";

export const workspaceApi = {
  getWorkspaces: () => apiClient<Workspace[]>("/workspaces"),

  createWorkspace: (dto: CreateWorkspaceDto) =>
    apiClient<Workspace>("/workspaces", {
      method: "POST",
      body: dto,
    }),
};
