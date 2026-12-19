import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { db, users } from "@/db";
import { getCurrentDbUser } from "@/lib/auth-user";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const expectedState = req.cookies.get("gh_oauth_state")?.value;

  if (!code) {
    return NextResponse.redirect(new URL("/workspace?error=missing_code", req.url));
  }
  if (!state || state !== expectedState) {
    return NextResponse.redirect(new URL("/workspace?error=invalid_state", req.url));
  }

  const user = await getCurrentDbUser();
  if (!user) {
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }

  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID!,
      client_secret: process.env.GITHUB_CLIENT_SECRET!,
      code,
      redirect_uri: process.env.GITHUB_REDIRECT_URI,
    }),
  });

  const data = await res.json().catch(() => ({}));
  const token: string | undefined = data.access_token;

  if (!res.ok || !token) {
    return NextResponse.redirect(new URL("/workspace?error=token_exchange_failed", req.url));
  }

  // Keep the token server-side only; background agent jobs read it from here.
  await db.update(users).set({ githubToken: token }).where(eq(users.id, user.id));

  const response = NextResponse.redirect(new URL("/workspace?connected=1", req.url));
  response.cookies.delete("gh_oauth_state");
  return response;
}
