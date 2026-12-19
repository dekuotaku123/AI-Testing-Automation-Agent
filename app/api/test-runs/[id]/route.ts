import { and, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db, repos, testRuns } from "@/db";
import { getCurrentDbUser } from "@/lib/auth-user";

/** Full details of a single run, including generated test files. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { id } = await params;
  const [run] = await db
    .select()
    .from(testRuns)
    .where(and(eq(testRuns.id, Number(id)), eq(testRuns.userId, String(user.id))));
  if (!run) return NextResponse.json({ error: "Run not found" }, { status: 404 });

  const [repo] = await db.select().from(repos).where(eq(repos.id, run.repoId));
  return NextResponse.json({ ...run, repo });
}
