import Anthropic from "@anthropic-ai/sdk";
import { betaStandardSchemaOutputFormat } from "@anthropic-ai/sdk/helpers/beta/standard-schema";
import type { z } from "zod";
import { AgentRefusalError, type AskOptions } from "../llm-types";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";

// Credentials come from ANTHROPIC_API_KEY. Created lazily so the app builds without it.
let client: Anthropic | null = null;
function getClient() {
  return (client ??= new Anthropic());
}

/**
 * Structured-output call to Claude. Server-side fallbacks are enabled so a
 * safety-classifier decline is retried on a fallback model automatically.
 */
export async function askAnthropic<S extends z.ZodType>(opts: AskOptions<S>): Promise<z.infer<S>> {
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
