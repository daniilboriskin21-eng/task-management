import { z } from "zod";

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Введите название задачи")
    .max(255, "Максимум 255 символов"),
  description: z.string().trim().optional(),
  columnId: z.string().min(1, "Выберите колонку"),
  priority: z.enum(["none", "low", "medium", "high", "urgent"]),
  dueDate: z.string().optional(),
});

export type CreateTaskFormValues = z.infer<typeof createTaskSchema>;
