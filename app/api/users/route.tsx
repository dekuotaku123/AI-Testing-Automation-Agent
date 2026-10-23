import { db, users } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm/sql/expressions/conditions";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    const user = await currentUser();

    try{
        const userResult  = await db.select().from(users).where(eq(users.email, user?.primaryEmailAddress?.emailAddress??''));
        if (userResult.length == 0) {
            const newUser = await db.insert(users).values({
                email: user?.primaryEmailAddress?.emailAddress ?? '',
                name: user?.firstName ?? 'New User',
            }).returning();
            return NextResponse.json({ message: "User created successfully", user: newUser[0] });
        }else{
            return NextResponse.json({ message: "User already exists", user: userResult[0] });
        }
    } catch (error) {
        console.error("Error fetching user:", error);
        return NextResponse.json({ message: "Error fetching user" }, { status: 500 });
    }

}