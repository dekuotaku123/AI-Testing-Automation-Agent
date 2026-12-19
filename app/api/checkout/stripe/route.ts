import { NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/auth-user";
import { findPack } from "@/lib/credits";
import { getStripe } from "@/lib/stripe";

/** Creates a Stripe Checkout session for a credit pack. */
export async function POST(req: Request) {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  try {
    const { packId } = await req.json();
    const pack = findPack(packId);
    if (!pack) return NextResponse.json({ error: "Unknown credit pack" }, { status: 400 });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      customer_email: user.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: pack.amount,
            product_data: { name: `${pack.name} pack: ${pack.credits.toLocaleString()} credits` },
          },
        },
      ],
      metadata: { userId: String(user.id), credits: String(pack.credits) },
      success_url: `${appUrl}/workspace?purchase=success`,
      cancel_url: `${appUrl}/pricing?canceled=true`,
    });

    return NextResponse.json({ sessionId: session.id, url: session.url });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
