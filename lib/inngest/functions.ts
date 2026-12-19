import { eq, sql } from "drizzle-orm";
import { NonRetriableError } from "inngest";
import { db, repos, testRuns, users, type GeneratedTestFile, type TestReview, type TestRunStatus } from "@/db";
import { AGENT_LIMITS, AgentRefusalError, AiDisabledError } from "@/lib/agent/llm";
import { generateTests, planTests, reviewTests } from "@/lib/agent/prompts";
import {
  commitFilesToNewBranch,
  getBranchSha,
  getFileContent,
  getRepo,
  getTree,
  GitHubError,
  openPullRequest,
} from "@/lib/agent/github";
import { scanTree } from "@/lib/agent/repo-scan";
import { inngest } from "./client";

export const TEST_RUN_EVENT = "agent/test-run.requested";

const { maxTargets: MAX_TARGETS, batchSize: BATCH_SIZE, maxFileBytes, maxCandidates } = AGENT_LIMITS;

async function setStatus(runId: number, status: TestRunStatus, extra: Partial<typeof testRuns.$inferInsert> = {}) {
  await db.update(testRuns).set({ status, ...extra }).where(eq(testRuns.id, runId));
}

/** Loads the run, its repo and the owner's GitHub token. Never returned from a step. */
async function loadRunContext(runId: number) {
  const [run] = await db.select().from(testRuns).where(eq(testRuns.id, runId));
  if (!run) throw new NonRetriableError(`Test run ${runId} not found`);
  const [repo] = await db.select().from(repos).where(eq(repos.id, run.repoId));
  if (!repo) throw new NonRetriableError(`Repository for run ${runId} not found`);
  const [user] = await db.select().from(users).where(eq(users.id, Number(run.userId)));
  if (!user?.githubToken) throw new NonRetriableError("GitHub is not connected. Reconnect GitHub and try again.");
  return { run, repo, token: user.githubToken };
}

async function readFiles(token: string, fullName: string, ref: string, paths: string[]) {
  const files = await Promise.all(
    paths.map(async (path) => ({ path, content: await getFileContent(token, fullName, path, ref).catch(() => null) })),
  );
  return files.filter((f): f is { path: string; content: string } => f.content !== null);
}

/** Wraps step work so permanent failures stop Inngest from retrying. */
async function guard<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof AgentRefusalError || err instanceof AiDisabledError) throw new NonRetriableError(err.message);
    if (err instanceof GitHubError && [401, 403, 404, 422].includes(err.status)) {
      throw new NonRetriableError(err.message);
    }
    throw err;
  }
}

/** Turns Inngest's transport errors (raw JSON about dropped connections) into a sentence for the run page. */
function readableError(message: string) {
  if (/error performing request|ECONNREFUSED|connection (was )?(forcibly )?(closed|refused)/i.test(message)) {
    return "The background job lost its connection to the app server (it was restarted or stopped). Run the agent again.";
  }
  return message;
}

function avoidCollision(path: string, taken: Set<string>) {
  if (!taken.has(path)) return path;
  const m = path.match(/^(.*?)(\.(test|spec))?(\.[^./]+)$/);
  const base = m ? m[1] : path;
  const kind = m?.[2] ?? "";
  const ext = m?.[4] ?? "";
  for (let i = 1; ; i++) {
    const candidate = `${base}.ai${i > 1 ? i : ""}${kind}${ext}`;
    if (!taken.has(candidate)) return candidate;
  }
}

/**
 * The AI testing agent:
 *   analyze repo -> plan targets -> generate tests in batches -> self-review & fix -> (optional) open PR
 * Each stage is a durable Inngest step, so a crash or timeout resumes where it stopped.
 */
export const runTestAgent = inngest.createFunction(
  {
    id: "run-test-agent",
    name: "AI Test Generation Agent",
    retries: 2,
    concurrency: { limit: 5 },
    onFailure: async ({ event, error }) => {
      const runId = Number(event.data.event.data.runId);
      const [run] = await db.select().from(testRuns).where(eq(testRuns.id, runId));
      if (!run || run.status === "failed" || run.status === "completed") return;
      await setStatus(runId, "failed", {
        error: readableError(error.message).slice(0, 1000),
        completedAt: new Date(),
        creditsUsed: 0,
      });
      // Refund the credits that were reserved when the run was queued.
      await db
        .update(users)
        .set({ credits: sql`${users.credits} + ${run.creditsUsed}` })
        .where(eq(users.id, Number(run.userId)));
    },
  },
  { event: TEST_RUN_EVENT },
  async ({ event, step }) => {
    const runId = Number(event.data.runId);

    // 1. Analyze the repository and plan which files to test.
    const { plan, baseSha, branch, existingTests } = await step.run("analyze-and-plan", () =>
      guard(async () => {
        const { repo, token } = await loadRunContext(runId);
        await setStatus(runId, "analyzing");

        const meta = await getRepo(token, repo.fullName);
        const branch = repo.defaultBranch || meta.default_branch;
        const baseSha = await getBranchSha(token, repo.fullName, branch);
        const { tree } = await getTree(token, repo.fullName, baseSha);
        const scan = scanTree(tree, maxFileBytes);

        if (scan.sourceFiles.length === 0) {
          throw new NonRetriableError("No supported source files were found in this repository.");
        }

        const manifests = await readFiles(token, repo.fullName, baseSha, scan.manifests);
        const plan = await planTests({
          repoName: repo.fullName,
          description: repo.description ?? meta.description,
          sourceFiles: scan.sourceFiles.slice(0, maxCandidates),
          existingTests: scan.existingTests,
          manifests,
          maxTargets: MAX_TARGETS,
        });
        if (plan.targets.length === 0) {
          throw new NonRetriableError("The agent could not find any files worth testing.");
        }

        await setStatus(runId, "generating", { plan });
        return { plan, baseSha, branch, existingTests: scan.existingTests.slice(0, 20) };
      }),
    );

    // 2. Generate tests in small batches (one durable step each).
    const batches: string[][] = [];
    for (let i = 0; i < plan.targets.length; i += BATCH_SIZE) {
      batches.push(plan.targets.slice(i, i + BATCH_SIZE).map((t) => t.path));
    }

    let generated: GeneratedTestFile[] = [];
    for (let i = 0; i < batches.length; i++) {
      const files = await step.run(`generate-batch-${i + 1}`, () =>
        guard(async () => {
          const { repo, token } = await loadRunContext(runId);
          const targets = await readFiles(token, repo.fullName, baseSha, batches[i]);
          const found = existingTests[0]
            ? (await readFiles(token, repo.fullName, baseSha, [existingTests[0]]))[0] ?? null
            : null;
          // Only use the example if it is short, so it doesn't crowd out the code under test.
          const example = found && found.content.length <= 6000 ? found : null;
          return generateTests({ plan, targets, context: [], existingTestExample: example });
        }),
      );
      generated = generated.concat(files);
    }

    if (generated.length === 0) {
      throw new NonRetriableError("The agent did not produce any test files.");
    }

    // 3. Self-review: a second pass checks every test against its source and fixes mistakes.
    await step.run("mark-reviewing", () => setStatus(runId, "reviewing", { files: generated }));

    // Review in the same small batches so each call fits the model's context window.
    const reviewedBatches: { files: GeneratedTestFile[]; review: TestReview }[] = [];
    for (let i = 0; i < generated.length; i += BATCH_SIZE) {
      const tests = generated.slice(i, i + BATCH_SIZE);
      const result = await step.run(`review-batch-${i / BATCH_SIZE + 1}`, () =>
        guard(async () => {
          const { repo, token } = await loadRunContext(runId);
          const sources = await readFiles(token, repo.fullName, baseSha, [...new Set(tests.map((t) => t.sourcePath))]);
          return reviewTests({ plan, sources, tests });
        }),
      );
      reviewedBatches.push(result);
    }

    const reviewed = await step.run("finalize-review", () =>
      guard(async () => {
        const { repo, token } = await loadRunContext(runId);
        const files = reviewedBatches.flatMap((b) => b.files);
        const review: TestReview = {
          score: Math.round(
            reviewedBatches.reduce((sum, b) => sum + b.review.score * b.files.length, 0) / Math.max(1, files.length),
          ),
          issues: reviewedBatches.flatMap((b) => b.review.issues),
          coverageNotes: reviewedBatches.map((b) => b.review.coverageNotes).filter(Boolean).join(" "),
        };

        // Make sure we never overwrite a file that already exists in the repo.
        const { tree } = await getTree(token, repo.fullName, baseSha);
        const taken = new Set(tree.map((e) => e.path));
        const safeFiles = files.map((f) => {
          const path = avoidCollision(f.path.replace(/^\/+/, ""), taken);
          taken.add(path);
          return { ...f, path };
        });

        const summary =
          `Generated ${safeFiles.length} test file(s) with ${plan.framework} covering ` +
          `${new Set(safeFiles.map((f) => f.sourcePath)).size} source file(s). Review score: ${review.score}/100.`;
        await setStatus(runId, "reviewing", { files: safeFiles, review, summary });
        return { files: safeFiles, review, summary };
      }),
    );

    // 4. Optionally push a branch and open a pull request so the repo's CI runs the tests.
    let prUrl: string | null = null;
    let prBranch: string | null = null;
    if (event.data.openPr) {
      const pr = await step.run("open-pull-request", () =>
        guard(async () => {
          const { repo, token } = await loadRunContext(runId);
          await setStatus(runId, "opening_pr");
          const newBranch = `ai-tests/run-${runId}`;
          await commitFilesToNewBranch({
            token,
            fullName: repo.fullName,
            baseSha,
            branch: newBranch,
            message: `test: add AI-generated ${plan.framework} tests`,
            files: reviewed.files.map((f) => ({ path: f.path, content: f.content })),
          });
          const body = [
            "## AI-generated tests",
            "",
            reviewed.summary,
            "",
            `**Run with:** \`${plan.runCommand}\``,
            plan.setupNotes ? `\n**Setup:** ${plan.setupNotes}\n` : "",
            "### Files",
            ...reviewed.files.map((f) => `- \`${f.path}\` covers \`${f.sourcePath}\`: ${f.description}`),
            "",
            "### Review notes",
            reviewed.review.coverageNotes,
            ...(reviewed.review.issues.length
              ? ["", "Issues found and fixed during review:", ...reviewed.review.issues.map((i) => `- ${i}`)]
              : []),
          ].join("\n");
          const pr = await openPullRequest({
            token,
            fullName: repo.fullName,
            head: newBranch,
            base: branch,
            title: `Add AI-generated ${plan.framework} tests`,
            body,
          });
          return { url: pr.html_url, branch: newBranch };
        }),
      );
      prUrl = pr.url;
      prBranch = pr.branch;
    }

    // 5. Done.
    await step.run("complete", () =>
      setStatus(runId, "completed", { prUrl, branch: prBranch, completedAt: new Date() }),
    );

    return { runId, files: reviewed.files.length, prUrl };
  },
);
