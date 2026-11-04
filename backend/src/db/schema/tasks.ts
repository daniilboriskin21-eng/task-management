import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { projects } from "./projects.js";
import { columns } from "./columns.js";
import { users } from "./users.js";
import { taskPriorityEnum } from "./enums.js";

export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    columnId: uuid("column_id")
      .notNull()
      .references(() => columns.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    priority: taskPriorityEnum("priority").notNull().default("none"),
    position: varchar("position", { length: 100 }).notNull(), // Lexorank внутри колонки
    dueDate: timestamp("due_date", { withTimezone: true }),
    assigneeId: uuid("assignee_id").references(() => users.id, {
      onDelete: "set null",
    }),
    creatorId: uuid("creator_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    // Уникальный номер задачи в проекте (ENG-1, ENG-2)
    uniqueIndex("uq_task_project_number").on(table.projectId, table.number),
    // Индекс для мгновенной сортировки карточек в колонке (Канбан)
    index("idx_tasks_column_position").on(table.columnId, table.position),
    // Составной индекс для быстрой фильтрации по проекту, приоритету и дедлайну
    index("idx_tasks_project_filters").on(
      table.projectId,
      table.priority,
      table.dueDate,
    ),
  ],
);
