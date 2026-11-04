import { pgTable, uuid, varchar } from "drizzle-orm/pg-core";
import { workspaces } from "./workspaces.js";

export const tags = pgTable("tags", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspacesId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 50 }).notNull(),
  color: varchar("color", { length: 20 }).notNull(), // HEX: "#6366f1"
});
