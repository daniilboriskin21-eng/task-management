import { pgTable, uuid, varchar, timestamp, index } from "drizzle-orm/pg-core";
import { boards } from "./boards.js";

export const columns = pgTable(
  "columns",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    boardId: uuid("board_id")
      .notNull()
      .references(() => boards.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 100 }).notNull(),
    position: varchar("position", { length: 100 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("idx_columns_board_position").on(table.boardId, table.position),
  ],
);
