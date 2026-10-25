import { db, repos } from "@/db";
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  const {
    repoId,
    userId,
    name,
    fullName,
    private_,
    htmlUrl,
    description,
    language,
    defaultBranch,
    updatedAt,
    owner,
  } = await req.json();
  const result = await db
    .insert(repos)
    .values({
      userId: userId,
      repoId: repoId,
      name: name,
      fullName: fullName,
      private: private_ ? 1 : 0,
      htmlUrl: htmlUrl,
      description: description,
      updatedAt: new Date(updatedAt),
      language: language,
      defaultBranch: defaultBranch,
      owner: owner,
    })
    .returning();
  return NextResponse.json(result[0]);
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  const result = await db
    .select()
    .from(repos)
    //@ts-ignore
    .where(eq(repos.userId, userId));

    return NextResponse.json(result);
}
