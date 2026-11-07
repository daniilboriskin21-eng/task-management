import { z } from "zod";

export const createWorkspaceSchema = z.object({
  name: z
    .string()
    .min(2, "Workspace name must be at least 2 characters")
    .max(100),
});

export const workspaceResponceSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  ownerId: z.string().uuid(),
  createdAt: z.string(),
});

export const workspaceWithRoleResponseSchema = workspaceResponceSchema.extend({
  role: z.enum(["owner", "admin", "member"]),
});

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
export type WorkspaceResponse = z.infer<typeof workspaceResponceSchema>;
