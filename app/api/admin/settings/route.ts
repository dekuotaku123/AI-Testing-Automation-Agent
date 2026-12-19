import { NextRequest, NextResponse } from "next/server";
import { isAdminEmail } from "@/lib/admin";
import { getAiSettings, setAiEnabled } from "@/lib/ai-switch";
import { PROVIDER } from "@/lib/agent/llm";
import { getCurrentDbUser } from "@/lib/auth-user";

async function requireAdmin() {
  const user = await getCurrentDbUser();
  if (!user) return { error: NextResponse.json({ error: "Not signed in" }, { status: 401 }) };
  if (!isAdminEmail(user.email)) return { error: NextResponse.json({ error: "Admins only" }, { status: 403 }) };
  return { user };
}

/** What the admin panel shows. Never includes the API key itself. */
function providerInfo() {
  switch (PROVIDER) {
    case "anthropic":
      return { provider: PROVIDER, model: process.env.ANTHROPIC_MODEL || "claude-opus-5-5", keySet: !!process.env.ANTHROPIC_API_KEY };
    case "openai-compatible":
      return {
        provider: PROVIDER,
        model: process.env.OPENAI_MODEL || "not set",
        baseUrl: process.env.OPENAI_BASE_URL || "https://openrouter.ai/api/v1",
        keySet: !!process.env.OPENAI_API_KEY,
      };
    default:
      return { provider: PROVIDER, model: process.env.OLLAMA_MODEL || "qwen3.5:4b", keySet: null };
  }
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  const settings = await getAiSettings();
  return NextResponse.json({
    aiEnabled: settings?.aiEnabled ?? false,
    updatedBy: settings?.updatedBy ?? null,
    updatedAt: settings?.updatedAt ?? null,
    ...providerInfo(),
  });
}

export async function POST(req: NextRequest) {
  const { user, error } = await requireAdmin();
  if (error) return error;
  const body = await req.json().catch(() => ({}));
  if (typeof body.aiEnabled !== "boolean") {
    return NextResponse.json({ error: "aiEnabled must be true or false" }, { status: 400 });
  }
  const row = await setAiEnabled(body.aiEnabled, user.email);
  return NextResponse.json({ aiEnabled: row.aiEnabled, updatedBy: row.updatedBy, updatedAt: row.updatedAt, ...providerInfo() });
}
