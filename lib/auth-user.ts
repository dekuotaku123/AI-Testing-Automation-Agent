import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { db, users, type User } from "@/db";

/**
 * Returns the database user for the signed-in Clerk user, creating it on
 * first visit. Returns null when nobody is signed in.
 */
export async function getCurrentDbUser(): Promise<User | null> {
  // Without Clerk keys nobody can be signed in.
  if (!process.env.CLERK_SECRET_KEY || !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null;
  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress;
  if (!clerkUser || !email) return null;

  const existing = await db.select().from(users).where(eq(users.email, email));
  if (existing.length > 0) return existing[0];

  const created = await db
    .insert(users)
    .values({ email, name: clerkUser.firstName ?? "New User" })
    .onConflictDoNothing()
    .returning();
  if (created.length > 0) return created[0];

  // Lost a race with a parallel request: read it back.
  const again = await db.select().from(users).where(eq(users.email, email));
  return again[0] ?? null;
}

/** Strips server-only fields before sending a user to the browser. */
export function toPublicUser(user: User) {
  const { githubToken, ...rest } = user;
  return { ...rest, githubConnected: !!githubToken };
}
