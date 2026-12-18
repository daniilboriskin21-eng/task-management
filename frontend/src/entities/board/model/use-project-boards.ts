import { useQuery } from "@tanstack/react-query";
import { boardApi } from "../api/board.api";
import { boardKeys } from "@/shared/api/query-keys";
import type { BoardSummary } from "./types";

export function useProjectBoards(projectId: string) {
  return useQuery<BoardSummary[]>({
    queryKey: boardKeys.list(projectId),
    queryFn: () => boardApi.getProjectBoards(projectId),
    enabled: Boolean(projectId),
  });
}
