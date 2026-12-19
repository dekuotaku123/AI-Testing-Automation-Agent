import { z } from "zod";
import { extractJson, type AskOptions } from "../llm-types";

const BASE_URL = (process.env.OLLAMA_BASE_URL || "http://localhost:11434").replace(/\/$/, "");
const MODEL = process.env.OLLAMA_MODEL || "qwen3.5:4b";
// Ollama's default context window is small and silently cuts off long prompts.
const NUM_CTX = Number(process.env.OLLAMA_NUM_CTX || 16384);
const THINK = process.env.OLLAMA_THINK === "true";

/**
 * One chat call against a local Ollama server. Streams the reply so long
 * generations don't hit HTTP header timeouts.
 */
async function chat(system: string, messages: { role: string; content: string }[], format: object) {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        stream: true,
        think: THINK,
        format,
        options: { num_ctx: NUM_CTX, temperature: 0.2 },
        messages: [{ role: "system", content: system }, ...messages],
      }),
    });
  } catch {
    throw new Error(`Could not reach Ollama at ${BASE_URL}. Is it running? (ollama serve)`);
  }
  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => "");
    throw new Error(`Ollama error (${res.status}): ${text.slice(0, 300)}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let content = "";
  let doneReason: string | undefined;

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let nl: number;
    while ((nl = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line) continue;
      const chunk = JSON.parse(line);
      if (chunk.error) throw new Error(`Ollama error: ${chunk.error}`);
      content += chunk.message?.content ?? "";
      if (chunk.done) doneReason = chunk.done_reason;
    }
  }

  if (doneReason === "length") {
    throw new Error(
      `The model ran out of context (OLLAMA_NUM_CTX=${NUM_CTX}). Raise OLLAMA_NUM_CTX or lower AGENT_BATCH_SIZE.`,
    );
  }
  return content;
}

export async function askOllama<S extends z.ZodType>(opts: AskOptions<S>): Promise<z.infer<S>> {
  const format = z.toJSONSchema(opts.schema);
  const messages = [{ role: "user", content: opts.prompt }];

  // Small local models occasionally return malformed JSON: give them one correction attempt.
  let lastError = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const text = await chat(opts.system, messages, format);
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
