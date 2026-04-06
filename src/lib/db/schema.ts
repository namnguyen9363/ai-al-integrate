import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const checklists = sqliteTable("checklists", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const checklistItems = sqliteTable("checklist_items", {
  id: text("id").primaryKey(),
  checklistId: text("checklist_id")
    .notNull()
    .references(() => checklists.id, { onDelete: "cascade" }),
  category: text("category", {
    enum: ["event", "condition", "custom_code", "general"],
  }).notNull(),
  description: text("description").notNull(),
  aiPrompt: text("ai_prompt").notNull(),
  severity: text("severity", {
    enum: ["critical", "warning", "info"],
  })
    .notNull()
    .default("warning"),
  order: integer("order").notNull().default(0),
});

export type Checklist = typeof checklists.$inferSelect;
export type NewChecklist = typeof checklists.$inferInsert;
export type ChecklistItem = typeof checklistItems.$inferSelect;
export type NewChecklistItem = typeof checklistItems.$inferInsert;
