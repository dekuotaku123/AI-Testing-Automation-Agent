import { z } from "zod";
import { extractJson, type AskOptions } from "../llm-types";

/**
 * Any OpenAI-compatible Chat Completions endpoint: OpenRouter, Alibaba Cloud
 * Model Studio (DashScope), LM Studio, vLLM, etc.
 */
const BASE_URL = (process.env.OPENAI_BASE_URL || "https://openrouter.ai/api/v1").replace(/\/$/, "");
const MODEL = process.env.OPENAI_MODEL || "";
const API_KEY = process.env.OPENAI_API_KEY || "";

export async function askOpenAICompatible<S extends z.ZodType>(opts: AskOptions<S>): Promise<z.infer<S>> {
  if (!MODEL) throw new Error("Set OPENAI_MODEL to the model name your provider uses.");

  const messages: { role: string; content: string }[] = [
    { role: "system", content: opts.system },
    { role: "user", content: opts.prompt },
  ];

  let lastError = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {}),
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.2,
        messages,
        response_format: {
          type: "json_schema",
          json_schema: { name: "result", schema: z.toJSONSchema(opts.schema) },
        },
      }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`LLM API error (${res.status}): ${text.slice(0, 300)}`);
    }
    const data = await res.json();
    const choice = data.choices?.[0];
    if (choice?.finish_reason === "length") {
      throw new Error("The model ran out of output tokens; lower AGENT_BATCH_SIZE.");
    }
    const text: string = choice?.message?.content ?? "";
    try {
      const parsed = opts.schema.safeParse(extractJson(text));
      if (parsed.success) return parsed.data;
      lastError = parsed.error.message;
    } catch (e) {
      lastError = (e as Error).message;
    }
    messages.push(
      { role: "assistant", content: text },
      { role: "user", content: `That reply did not match the required JSON schema (${lastError.slice(0, 500)}). Reply again with only valid JSON.` },
    );
  }
  throw new Error(`Model output did not match the expected format: ${lastError.slice(0, 300)}`);
}
