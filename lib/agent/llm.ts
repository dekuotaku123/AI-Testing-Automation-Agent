import type { z } from "zod";
import { isAiEnabled, AI_DISABLED_MESSAGE } from "@/lib/ai-switch";
import { AiDisabledError, type AskOptions } from "./llm-types";
import { askAnthropic } from "./providers/anthropic";
import { askOllama } from "./providers/ollama";
import { askOpenAICompatible } from "./providers/openai-compatible";

export { AgentRefusalError, AiDisabledError } from "./llm-types";

/**
 * Which LLM backend the agent uses:
 *   ollama            - local model, free (default, e.g. qwen3.5:4b)
 *   openai-compatible - OpenRouter, DashScope, LM Studio, vLLM, ...
 *   anthropic         - Claude
 */
export const PROVIDER = (process.env.LLM_PROVIDER || "ollama") as "ollama" | "openai-compatible" | "anthropic";

const isLocal = PROVIDER === "ollama";

/** Small local models need smaller jobs: fewer files per call and smaller files. */
export const AGENT_LIMITS = {
  maxTargets: Number(process.env.AGENT_MAX_TARGETS || (isLocal ? 4 : 8)),
  batchSize: Number(process.env.AGENT_BATCH_SIZE || (isLocal ? 1 : 3)),
  maxFileBytes: Number(process.env.AGENT_MAX_FILE_BYTES || (isLocal ? 16_000 : 60_000)),
  maxCandidates: isLocal ? 150 : 400,
};

export async function ask<S extends z.ZodType>(opts: AskOptions<S>): Promise<z.infer<S>> {
  // The admin's switch is checked before every request, so turning it off also stops runs already in progress.
  if (!(await isAiEnabled())) throw new AiDisabledError(AI_DISABLED_MESSAGE);
  switch (PROVIDER) {
    case "anthropic":
      return askAnthropic(opts);
    case "openai-compatible":
      return askOpenAICompatible(opts);
    default:
      return askOllama(opts);
  }
}
