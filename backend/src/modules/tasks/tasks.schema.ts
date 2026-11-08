import { z } from "zod";

export const taskPrioritySchema = z.enum([
  "none",
  "low",
  "medium",
  "high",
  "urgent",
]);

export const createTaskSchema = z.object({
  columnId: z.string().uuid("Некорректный UUID колонки"),
  title: z
    .string()
    .trim()
    .min(1, "Название задачи обязательно")
    .max(255, "Название не должно превышать 255 символов"),
  description: z.string().trim().optional(),
  priority: taskPrioritySchema.default("none"),
  dueDate: z.string().datetime().optional().nullable(),
  assigneeId: z
    .string()
    .uuid("Некорректный UUID исполнителя")
    .optional()
    .nullable(),
  tagIds: z.array(z.string().uuid("Некорректный UUID тега")).optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export const tagResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  color: z.string(),
});

export const assigneeResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
  avatarUrl: z.string().nullable(),
});

export const taskResponseSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  columnId: z.string().uuid(),
  number: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  priority: taskPrioritySchema,
  position: z.string(),
  dueDate: z.string().nullable(),
  assigneeId: z.string().uuid().nullable(),
  creatorId: z.string().uuid(),
  createdAt: z.string(),
  updatedAt: z.string(),
  assignee: assigneeResponseSchema.nullable(),
  tags: z.array(tagResponseSchema),
});

export type TaskResponse = z.infer<typeof taskResponseSchema>;

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Название не может быть пустым")
      .max(255)
      .optional(),
    description: z.string().trim().nullable().optional(),
    priority: taskPrioritySchema.optional(),
    dueDate: z.string().datetime().nullable().optional(),
    assigneeId: z
      .string()
      .uuid("Некорректный UUID исполнителя")
      .nullable()
      .optional(),
    tagIds: z.array(z.string().uuid("Некорректный UUID тега")).optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    "Тело запроса должно содержать хотя бы одно поле для обновления",
  );

export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

export const moveTaskSchema = z.object({
  targetColumnId: z.string().uuid("Некорректный UUID целевой колонки"),
  position: z
    .string()
    .trim()
    .min(1, "Позиция не может быть пустой")
    .max(100, "Позиция превышает лимит длины"),
});

export type MoveTaskInput = z.infer<typeof moveTaskSchema>;

export const moveTaskResponseSchema = z.object({
  id: z.string().uuid(),
  columnId: z.string().uuid(),
  position: z.string(),
  updatedAt: z.string(),
});

export const getTasksFilterSchema = z.object({
  search: z.string().trim().optional(),
  priority: z
    .union([z.array(taskPrioritySchema), z.string()])
    .optional()
    .transform((val) => {
      if (!val) return undefined;
      if (Array.isArray(val)) return val;
      return val
        .split(",")
        .map((s) => s.trim())
        .filter((s) => taskPrioritySchema.safeParse(s).success) as Array<
        z.infer<typeof taskPrioritySchema>
      >;
    }),
  assigneeId: z.string().uuid("Некорректный UUID исполнителя").optional(),
  tagIds: z
    .union([z.array(z.string().uuid()), z.string()])
    .optional()
    .transform((val) => {
      if (!val) return undefined;
      if (Array.isArray(val)) return val;
      return val
        .split(",")
        .map((s) => s.trim())
        .filter((s) => z.string().uuid().safeParse(s).success);
    }),
});

export type GetTasksFilterInput = z.infer<typeof getTasksFilterSchema>;
