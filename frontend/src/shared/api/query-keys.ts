/**
 * Единая фабрика Query Keys для предсказуемого управления кэшем TanStack Query
 */
export const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

export const workspaceKeys = {
  all: ["workspaces"] as const,
  lists: () => [...workspaceKeys.all, "list"] as const,
  detail: (slug: string) => [...workspaceKeys.all, "detail", slug] as const,
};

export const projectKeys = {
  all: ["projects"] as const,
  list: (workspaceSlug: string) =>
    [...projectKeys.all, "list", workspaceSlug] as const,
};

export const boardKeys = {
  all: ["boards"] as const,
  detail: (boardId: string) => [...boardKeys.all, "detail", boardId] as const,
};

export const taskKeys = {
  all: ["tasks"] as const,
  board: (boardId: string) => [...taskKeys.all, "board", boardId] as const,
  filtered: (boardId: string, filters: Record<string, unknown>) =>
    [...taskKeys.board(boardId), "filtered", filters] as const,
  detail: (taskId: string) => [...taskKeys.all, "detail", taskId] as const,
};
