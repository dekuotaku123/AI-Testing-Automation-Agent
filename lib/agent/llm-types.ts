import type { z } from "zod";

export type AskOptions<S extends z.ZodType> = {
  system: string;
  prompt: string;
  schema: S;
  /** How hard the model should think. Only some providers use this. */
  effort: "low" | "medium" | "high";
};

/** The model declined the request; retrying will not help. */
export class AgentRefusalError extends Error {}

/** The admin has switched AI requests off; retrying will not help until it is switched back on. */
export class AiDisabledError extends Error {}

/** Pulls a JSON value out of model text that may be wrapped in ``` fences or prose. */
export function extractJson(text: string): unknown {
  const cleaned = text
    .replace(/<think>[\s\S]*?<\/think>/g, "")
    .replace(/^\s*```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.search(/[{[]/);
    const end = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));
    if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
    throw new Error("Model reply was not valid JSON");
  }
}
