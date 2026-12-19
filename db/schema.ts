import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  // Clerk's user id, so requests can find the user from the session token without calling Clerk's API.
  clerkId: text("clerk_id").unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  credits: integer("credits").default(1000).notNull(),
  // GitHub OAuth token, stored server-side so background jobs can use it.
  githubToken: text("github_token"),
});

export const repos = pgTable(
  "repos",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    repoId: integer("repo_id").notNull(),
    name: text("name").notNull(),
    fullName: text("full_name").notNull(),
    private: integer("private"),
    htmlUrl: text("html_url"),
    description: text("description"),
    language: text("language"),
    defaultBranch: text("default_branch"),
    owner: text("owner"),
    updatedAt: timestamp("updated_at"),
  },
  (t) => [uniqueIndex("repos_user_repo_idx").on(t.userId, t.repoId)],
);

export type TestRunStatus =
  | "queued"
  | "analyzing"
  | "generating"
  | "reviewing"
  | "opening_pr"
  | "completed"
  | "failed";

export type GeneratedTestFile = {
  path: string;
  sourcePath: string;
  description: string;
  content: string;
};

export type TestPlan = {
  framework: string;
  language: string;
  runCommand: string;
  setupNotes: string;
  targets: { path: string; reason: string }[];
};

export type TestReview = {
  score: number;
  issues: string[];
  coverageNotes: string;
};

export const testRuns = pgTable("test_runs", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  repoId: integer("repo_id")
    .notNull()
    .references(() => repos.id, { onDelete: "cascade" }),
  status: text("status").$type<TestRunStatus>().default("queued").notNull(),
  openPr: boolean("open_pr").default(false).notNull(),
  plan: jsonb("plan").$type<TestPlan>(),
  files: jsonb("files").$type<GeneratedTestFile[]>(),
  review: jsonb("review").$type<TestReview>(),
  summary: text("summary"),
  branch: text("branch"),
  prUrl: text("pr_url"),
  error: text("error"),
  creditsUsed: integer("credits_used").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const payments = pgTable("payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  // Razorpay order id; unique, so a payment is never credited twice.
  orderId: text("order_id").notNull().unique(),
  credits: integer("credits").notNull(),
  // In the currency's smallest unit (paise for INR).
  amount: integer("amount").notNull(),
  currency: text("currency").default("INR").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Repo = typeof repos.$inferSelect;
export type NewRepo = typeof repos.$inferInsert;
export type TestRun = typeof testRuns.$inferSelect;

/** Site-wide settings the admin controls. Always a single row with id = 1. */
export const appSettings = pgTable("app_settings", {
  id: integer("id").primaryKey().default(1),
  // Master switch for every call to the AI provider. Off until an admin turns it on.
  aiEnabled: boolean("ai_enabled").default(false).notNull(),
  updatedBy: text("updated_by"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type AppSettings = typeof appSettings.$inferSelect;
