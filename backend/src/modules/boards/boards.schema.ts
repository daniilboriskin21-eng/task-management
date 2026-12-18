import { z } from "zod";

export const createBoardSchema = z.object({
  name: z.string().trim().min(1, "Board name is required").max(100),
});

export const boardSummaryResponseSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  name: z.string(),
  createdAt: z.string(),
});

export const createColumnSchema = z.object({
  name: z.string().min(1, "Column name is required").max(100),
});

export const columnResponseSchema = z.object({
  id: z.string().uuid(),
  boardId: z.string().uuid(),
  name: z.string(),
  position: z.string(),
  createdAt: z.string(),
});

export const boardDetailsResponseSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  name: z.string(),
  createdAt: z.string(),
  columns: z.array(columnResponseSchema),
});

export type CreateBoardInput = z.infer<typeof createBoardSchema>;
export type CreateColumnInput = z.infer<typeof createColumnSchema>;
