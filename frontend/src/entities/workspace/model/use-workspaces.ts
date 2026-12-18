import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { workspaceApi } from "../api/workspace.api";
import { workspaceKeys } from "@/shared/api/query-keys";
import type { CreateWorkspaceDto, Workspace } from "./types";

export function useWorkspaces() {
  return useQuery<Workspace[]>({
    queryKey: workspaceKeys.lists(),
    queryFn: workspaceApi.getWorkspaces,
  });
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient();

  return useMutation<Workspace, Error, CreateWorkspaceDto>({
    mutationFn: workspaceApi.createWorkspace,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workspaceKeys.all });
      toast.success("Рабочее пространство создано");
    },
    onError: (error) => {
      toast.error("Не удалось создать пространство", {
        description: error.message || "Попробуйте повторить позже.",
      });
    },
  });
}
