import { eq } from "drizzle-orm";
import { appSettings, db, type AppSettings } from "@/db";

const ROW_ID = 1;

/** The admin's AI switch. With no row saved yet the switch is off. */
export async function getAiSettings(): Promise<Pick<AppSettings, "aiEnabled" | "updatedBy" | "updatedAt"> | null> {
  const [row] = await db.select().from(appSettings).where(eq(appSettings.id, ROW_ID));
  return row ?? null;
}

export async function isAiEnabled() {
  return (await getAiSettings())?.aiEnabled ?? false;
}

export async function setAiEnabled(aiEnabled: boolean, updatedBy: string) {
  const values = { aiEnabled, updatedBy, updatedAt: new Date() };
  const [row] = await db
    .insert(appSettings)
    .values({ id: ROW_ID, ...values })
    .onConflictDoUpdate({ target: appSettings.id, set: values })
    .returning();
  return row;
}

export const AI_DISABLED_MESSAGE = "AI requests are switched off by the admin. Try again later.";
