import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(1, "Project name is required").max(100),
  key: z
    .string()
    .min(2, "Key must be at least 2 characters")
    .max(10, "Key cannot exceed 10 characters")
    .regex(
      /^[A-Za-z0-9]+$/,
      "Key must be alphanumeric (letters and numbers only)",
    ),
});

export const projectResponseSchema = z.object({
  id: z.string().uuid(),
  workspaceId: z.string().uuid(),
  name: z.string(),
  key: z.string(),
  createdAt: z.string(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type ProjectResponse = z.infer<typeof projectResponseSchema>;
