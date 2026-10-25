import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  credits : integer("credits").default(1000).notNull(),
});

export const repos = pgTable("repos", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Add this missing column
  repoId: integer("repo_id").notNull(),
  name: text("name").notNull(),
  fullName: text("full_name").notNull(),
  private: integer("private"),
  htmlUrl: text("html_url"),
  description: text("description"),
  language: text("language"), // Add this missing column
  defaultBranch: text("default_branch"),
  owner: text("owner"),
  updatedAt: timestamp("updated_at"),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Repo = typeof repos.$inferSelect;
export type NewRepo = typeof repos.$inferInsert;
