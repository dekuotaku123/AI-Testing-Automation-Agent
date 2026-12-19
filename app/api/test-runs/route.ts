import { and, desc, eq, gte, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db, repos, testRuns, users } from "@/db";
import { AI_DISABLED_MESSAGE, isAiEnabled } from "@/lib/ai-switch";
import { getCurrentDbUser } from "@/lib/auth-user";
import { CREDITS_PER_RUN } from "@/lib/credits";
import { inngest } from "@/lib/inngest/client";
import { TEST_RUN_EVENT } from "@/lib/inngest/functions";

/** Starts a new AI test-generation run for one of the user's repositories. */
export async function POST(req: NextRequest) {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (!user.githubToken) {
    return NextResponse.json({ error: "Connect GitHub before running the agent." }, { status: 400 });
  }

  if (!(await isAiEnabled())) {
    return NextResponse.json({ error: AI_DISABLED_MESSAGE }, { status: 503 });
  }

  const body = await req.json().catch(() => ({}));
  const repoId = Number(body.repoId);
  const openPr = !!body.openPr;

  const [repo] = await db
    .select()
    .from(repos)
    .where(and(eq(repos.id, repoId), eq(repos.userId, String(user.id))));
  if (!repo) return NextResponse.json({ error: "Repository not found" }, { status: 404 });

  const active = await db
    .select({ id: testRuns.id })
    .from(testRuns)
    .where(
      and(
        eq(testRuns.repoId, repo.id),
        sql`${testRuns.status} not in ('completed', 'failed')`,
      ),
    );
  if (active.length > 0) {
    return NextResponse.json({ error: "A run is already in progress for this repository." }, { status: 409 });
  }

  // Reserve credits atomically; refunded by the agent if the run fails.
  const charged = await db
    .update(users)
    .set({ credits: sql`${users.credits} - ${CREDITS_PER_RUN}` })
    .where(and(eq(users.id, user.id), gte(users.credits, CREDITS_PER_RUN)))
    .returning({ credits: users.credits });
  if (charged.length === 0) {
    return NextResponse.json({ error: "Not enough credits. Buy more on the Pricing page." }, { status: 402 });
  }

  const [run] = await db
    .insert(testRuns)
    .values({ userId: String(user.id), repoId: repo.id, openPr, creditsUsed: CREDITS_PER_RUN })
    .returning();

  try {
    await inngest.send({ name: TEST_RUN_EVENT, data: { runId: run.id, openPr } });
  } catch (err) {
    console.error("Failed to enqueue test run", err);
    await db
      .update(testRuns)
      .set({ status: "failed", error: "Could not start the background job. Is Inngest running?", creditsUsed: 0, completedAt: new Date() })
      .where(eq(testRuns.id, run.id));
    await db
      .update(users)
      .set({ credits: sql`${users.credits} + ${CREDITS_PER_RUN}` })
      .where(eq(users.id, user.id));
    return NextResponse.json({ error: "Could not start the background job." }, { status: 503 });
  }

  return NextResponse.json({ run, credits: charged[0].credits });
}

/** Lists runs for a repository (newest first). */
export async function GET(req: NextRequest) {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const repoId = Number(req.nextUrl.searchParams.get("repoId"));
  const runs = await db
    .select({
      id: testRuns.id,
      repoId: testRuns.repoId,
      status: testRuns.status,
      summary: testRuns.summary,
      prUrl: testRuns.prUrl,
      error: testRuns.error,
      openPr: testRuns.openPr,
      createdAt: testRuns.createdAt,
      completedAt: testRuns.completedAt,
    })
    .from(testRuns)
    .where(
      repoId
        ? and(eq(testRuns.userId, String(user.id)), eq(testRuns.repoId, repoId))
        : eq(testRuns.userId, String(user.id)),
    )
    .orderBy(desc(testRuns.id))
    .limit(50);

  return NextResponse.json(runs);
}
