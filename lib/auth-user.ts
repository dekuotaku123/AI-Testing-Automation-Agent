import { auth, currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { db, users, type User } from "@/db";
import { isAdminEmail } from "@/lib/admin";

/**
 * Returns the database user for the signed-in Clerk user, creating it on
 * first visit. Returns null when nobody is signed in.
 *
 * The usual path is one database query: `auth()` reads the session token
 * locally. Clerk's API (`currentUser()`, a network round trip) is only called
 * the first time we see a Clerk user, to learn their email.
 */
export async function getCurrentDbUser(): Promise<User | null> {
  // Without Clerk keys nobody can be signed in.
  if (!process.env.CLERK_SECRET_KEY || !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return null;
  const { userId: clerkId } = await auth();
  if (!clerkId) return null;

  const [known] = await db.select().from(users).where(eq(users.clerkId, clerkId));
  if (known) return known;

  // First visit (or an account created before clerk_id existed): look the user up by email.
  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress;
  if (!clerkUser || !email) return null;

  const [byEmail] = await db.update(users).set({ clerkId }).where(eq(users.email, email)).returning();
  if (byEmail) return byEmail;

  const created = await db
    .insert(users)
    .values({ email, clerkId, name: clerkUser.firstName ?? "New User" })
    .onConflictDoNothing()
    .returning();
  if (created.length > 0) return created[0];

  // Lost a race with a parallel request: read it back.
  const [again] = await db.select().from(users).where(eq(users.clerkId, clerkId));
  return again ?? null;
}

/** Strips server-only fields before sending a user to the browser. */
export function toPublicUser(user: User) {
  const { githubToken, clerkId, ...rest } = user;
  return { ...rest, githubConnected: !!githubToken, isAdmin: isAdminEmail(user.email) };
}
