import { eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { db, payments, users } from "@/db";
import { getStripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature") || "";

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET || "");
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = Number(session.metadata?.userId);
    const credits = Number(session.metadata?.credits);

    if (session.payment_status === "paid" && userId && credits > 0) {
      // Record the payment first; the unique session id makes webhook retries idempotent.
      const inserted = await db
        .insert(payments)
        .values({ userId, stripeSessionId: session.id, credits, amount: session.amount_total ?? 0 })
        .onConflictDoNothing()
        .returning({ id: payments.id });

      if (inserted.length > 0) {
        await db
          .update(users)
          .set({ credits: sql`${users.credits} + ${credits}` })
          .where(eq(users.id, userId));
      }
    }
  }

  return NextResponse.json({ received: true });
}
