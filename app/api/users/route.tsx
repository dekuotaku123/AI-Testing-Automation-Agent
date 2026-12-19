import { NextResponse } from "next/server";
import { getCurrentDbUser, toPublicUser } from "@/lib/auth-user";

/** Returns (and on first visit creates) the signed-in user's account. */
export async function POST() {
  try {
    const user = await getCurrentDbUser();
    if (!user) {
      return NextResponse.json({ message: "Not signed in" }, { status: 401 });
    }
    return NextResponse.json({ user: toPublicUser(user) });
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json({ message: "Error fetching user" }, { status: 500 });
  }
}

export const GET = POST;
