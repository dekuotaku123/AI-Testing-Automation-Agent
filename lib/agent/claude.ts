import Anthropic from "@anthropic-ai/sdk";
import { betaStandardSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/beta/standard-schema";
import { z } from "zod";
import type { GeneratedTestFile, TestPlan, TestReview } from "@/db/schema";

export const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";

// Credentials come from ANTHROPIC_API_KEY (or an `ant auth login` profile in local dev).
// Created lazily so the app builds without credentials.
let client: Anthropic | null = null;
function getClient() {
  return (client ??= new Anthropic());
}

export class AgentRefusalError extends Error {}

/**
 * One structured-output call to Claude. Server-side fallbacks are enabled so a
 * safety-classifier decline is retried on a fallback model automatically.
 */
async function ask<S extends z.ZodType>(opts: {
  system: string;
  prompt: string;
  schema: S;
  effort: "low" | "medium" | "high";
}): Promise<z.infer<S>> {
  const response = await getClient().beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: opts.system,
    messages: [{ role: "user", content: opts.prompt }],
    output_config: {
      effort: opts.effort,
      format: betaStandardSchemaOutputFormat(opts.schema),
    },
  });

  if (response.stop_reason === "refusal") {
    throw new AgentRefusalError(
      `Claude declined this request${response.stop_details?.category ? ` (${response.stop_details.category})` : ""}.`,
    );
  }
  if (response.stop_reason === "max_tokens") {
    throw new Error("Claude ran out of output tokens; try a smaller batch of files.");
  }
  if (!response.parsed_output) {
    throw new Error("Claude returned output that did not match the expected schema.");
  }
  return response.parsed_output as z.infer<S>;
}

function fence(path: string, content: string) {
  return `<file path="${path}">\n${content}\n</file>`;
}

// ---------------------------------------------------------------- planning

const PlanSchema = z.object({
  language: z.string().describe("Primary language of the code under test"),
  framework: z.string().describe("Test framework to use, e.g. vitest, jest, pytest, go test"),
  runCommand: z.string().describe("Command a developer runs to execute the generated tests"),
  setupNotes: z
    .string()
    .describe("Dev dependencies or config the repo needs before the tests can run; empty if none"),
  targets: z
    .array(z.object({ path: z.string(), reason: z.string() }))
    .describe("Source files to test, most valuable first"),
});

export async function planTests(input: {
  repoName: string;
  description: string | null;
  sourceFiles: { path: string; size: number }[];
  existingTests: string[];
  manifests: { path: string; content: string }[];
  maxTargets: number;
}): Promise<TestPlan> {
  const plan = await ask({
    effort: "medium",
    schema: PlanSchema,
    system:
      "You are a senior test engineer. You plan unit-test suites for unfamiliar repositories. " +
      "Prefer the test framework the repository already uses; otherwise pick the conventional one for its stack.",
    prompt: [
      `Repository: ${input.repoName}`,
      input.description ? `Description: ${input.description}` : "",
      "",
      "Manifest and config files:",
      ...input.manifests.map((m) => fence(m.path, m.content)),
      "",
      `Existing test files (${input.existingTests.length}):`,
      input.existingTests.slice(0, 100).join("\n") || "(none)",
      "",
      "Candidate source files (path, bytes):",
      input.sourceFiles.map((f) => `${f.path}\t${f.size}`).join("\n"),
      "",
      `Choose up to ${input.maxTargets} source files where unit tests add the most value: business logic, ` +
        "utilities, parsers, API handlers with logic. Skip files that are pure configuration, pure markup, " +
        "generated code, or already well covered by the existing tests. Every target path must be copied " +
        "exactly from the candidate list.",
    ].join("\n"),
  });

  const known = new Set(input.sourceFiles.map((f) => f.path));
  return {
    ...plan,
    targets: plan.targets.filter((t) => known.has(t.path)).slice(0, input.maxTargets),
  };
}

// -------------------------------------------------------------- generation

const GeneratedSchema = z.object({
  files: z.array(
    z.object({
      path: z.string().describe("Repository-relative path for the new test file"),
      sourcePath: z.string().describe("The source file this test file covers"),
      description: z.string().describe("One sentence on what the tests cover"),
      content: z.string().describe("Complete contents of the test file"),
    }),
  ),
});

export async function generateTests(input: {
  plan: TestPlan;
  targets: { path: string; content: string }[];
  context: { path: string; content: string }[];
  existingTestExample: { path: string; content: string } | null;
}): Promise<GeneratedTestFile[]> {
  const result = await ask({
    effort: "high",
    schema: GeneratedSchema,
    system:
      "You are a senior test engineer writing unit tests that will be committed to the repository as-is. " +
      "Write tests that compile and pass against the code exactly as it is written. Test real behaviour " +
      "through public interfaces: normal cases, edge cases, and error paths. Mock network, database, " +
      "filesystem and time at the boundary; never call real external services. Do not invent functions " +
      "or exports that are not in the source. Follow the repository's existing conventions for test file " +
      "location and naming when an example test is given.",
    prompt: [
      `Framework: ${input.plan.framework} (${input.plan.language}). Tests run with: ${input.plan.runCommand}`,
      input.plan.setupNotes ? `Setup notes: ${input.plan.setupNotes}` : "",
      "",
      input.existingTestExample
        ? `Example of an existing test in this repo, for conventions:\n${fence(input.existingTestExample.path, input.existingTestExample.content)}\n`
        : "",
      input.context.length ? "Supporting files (read for context, do not test):" : "",
      ...input.context.map((c) => fence(c.path, c.content)),
      "",
      "Write one test file for each of these source files:",
      ...input.targets.map((t) => fence(t.path, t.content)),
    ].join("\n"),
  });
  return result.files;
}

// ------------------------------------------------------------------ review

const ReviewSchema = z.object({
  score: z.number().describe("Overall quality of the suite, 0-100"),
  issues: z.array(z.string()).describe("Concrete problems found; empty if none"),
  coverageNotes: z.string().describe("What is well covered and what is still missing"),
  fixes: z
    .array(z.object({ path: z.string(), content: z.string() }))
    .describe("Full corrected contents for any test file that needed changes; omit files that were fine"),
});

export async function reviewTests(input: {
  plan: TestPlan;
  sources: { path: string; content: string }[];
  tests: GeneratedTestFile[];
}): Promise<{ review: TestReview; files: GeneratedTestFile[] }> {
  const result = await ask({
    effort: "high",
    schema: ReviewSchema,
    system:
      "You are reviewing machine-written unit tests before they are committed. Check each test against " +
      "the source it covers: wrong imports or paths, calls to functions that do not exist, assertions that " +
      `would fail against the real code, missing mocks for I/O, and ${input.plan.framework} API misuse. ` +
      "Fix every problem you find by returning the full corrected file.",
    prompt: [
      "Source files:",
      ...input.sources.map((s) => fence(s.path, s.content)),
      "",
      "Generated test files:",
      ...input.tests.map((t) => fence(t.path, t.content)),
    ].join("\n"),
  });

  const fixes = new Map(result.fixes.map((f) => [f.path, f.content]));
  return {
    review: {
      score: Math.max(0, Math.min(100, Math.round(result.score))),
      issues: result.issues,
      coverageNotes: result.coverageNotes,
    },
    files: input.tests.map((t) => (fixes.has(t.path) ? { ...t, content: fixes.get(t.path)! } : t)),
  };
}
