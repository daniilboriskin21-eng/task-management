import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { projectApi } from "../api/project.api";
import { projectKeys } from "@/shared/api/query-keys";
import type { CreateProjectDto, Project } from "./types";

export function useWorkspaceProjects(workspaceId: string) {
  return useQuery<Project[]>({
    queryKey: projectKeys.list(workspaceId),
    queryFn: () => projectApi.getWorkspaceProjects(workspaceId),
    enabled: Boolean(workspaceId),
  });
}

export function useCreateProject(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation<Project, Error, CreateProjectDto>({
    mutationFn: (dto) => projectApi.createProject(workspaceId, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.list(workspaceId),
      });
      toast.success("Проект создан");
    },
    onError: (error) => {
      toast.error("Не удалось создать проект", {
        description: error.message || "Попробуйте повторить позже.",
      });
    },
  });
}
