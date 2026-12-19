import { and, desc, eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db, repos, testRuns } from "@/db";
import { getCurrentDbUser } from "@/lib/auth-user";

/** Adds a GitHub repository to the signed-in user's workspace. */
export async function POST(req: NextRequest) {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const body = await req.json();
  if (!body?.repoId || !body?.fullName || !body?.name) {
    return NextResponse.json({ error: "Missing repository details" }, { status: 400 });
  }

  const values = {
    userId: String(user.id),
    repoId: Number(body.repoId),
    name: String(body.name),
    fullName: String(body.fullName),
    private: body.private_ ? 1 : 0,
    htmlUrl: body.htmlUrl ?? null,
    description: body.description ?? null,
    language: body.language ?? null,
    defaultBranch: body.defaultBranch ?? null,
    owner: body.owner ?? null,
    updatedAt: body.updatedAt ? new Date(body.updatedAt) : null,
  };

  const [saved] = await db
    .insert(repos)
    .values(values)
    .onConflictDoUpdate({
      target: [repos.userId, repos.repoId],
      set: { ...values },
    })
    .returning();

  return NextResponse.json(saved);
}

/** Lists the user's workspace repositories, each with its latest test run. */
export async function GET() {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  // Independent queries: run them in parallel (each is a full round trip to the database).
  const [userRepos, runs] = await Promise.all([
    db.select().from(repos).where(eq(repos.userId, String(user.id))).orderBy(desc(repos.id)),
    db
    .select({
      id: testRuns.id,
      repoId: testRuns.repoId,
      status: testRuns.status,
      createdAt: testRuns.createdAt,
    })
    .from(testRuns)
    .where(eq(testRuns.userId, String(user.id)))
    .orderBy(desc(testRuns.id)),
  ]);

  const latest = new Map<number, (typeof runs)[number]>();
  for (const r of runs) if (!latest.has(r.repoId)) latest.set(r.repoId, r);

  return NextResponse.json(userRepos.map((r) => ({ ...r, latestRun: latest.get(r.id) ?? null })));
}

/** Removes a repository (and its run history) from the workspace. */
export async function DELETE(req: NextRequest) {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await db.delete(repos).where(and(eq(repos.id, id), eq(repos.userId, String(user.id))));
  return NextResponse.json({ ok: true });
}
