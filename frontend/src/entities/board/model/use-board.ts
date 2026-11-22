import { useQuery } from "@tanstack/react-query";
import { boardApi } from "../api/board.api";
import { boardKeys } from "@/shared/api/query-keys";
import type { Board } from "./types";

export function useBoard(boardId: string) {
  return useQuery<Board>({
    queryKey: boardKeys.detail(boardId),
    queryFn: () => boardApi.getBoard(boardId),
    enabled: Boolean(boardId),
  });
}
