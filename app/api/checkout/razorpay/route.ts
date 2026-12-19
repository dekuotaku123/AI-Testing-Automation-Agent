import { NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/auth-user";
import { CURRENCY, findPack } from "@/lib/credits";
import { createOrder, razorpayKeyId } from "@/lib/razorpay";

/** Creates a Razorpay order for a credit pack; the browser then opens Checkout with it. */
export async function POST(req: Request) {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  try {
    const { packId } = await req.json();
    const pack = findPack(packId);
    if (!pack) return NextResponse.json({ error: "Unknown credit pack" }, { status: 400 });

    // The price and credits are fixed here on the server and stored on the order,
    // so the browser can never change what is paid or what is credited.
    const order = await createOrder({
      amount: pack.amount,
      currency: CURRENCY,
      receipt: `u${user.id}-${pack.id}-${Date.now()}`,
      notes: { userId: String(user.id), credits: String(pack.credits), packId: pack.id },
    });

    return NextResponse.json({
      keyId: razorpayKeyId(),
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      description: `${pack.name} pack: ${pack.credits.toLocaleString("en-IN")} credits`,
      prefill: { name: user.name ?? "", email: user.email },
    });
  } catch (err: any) {
    console.error("Razorpay order failed", err);
    return NextResponse.json({ error: err.message ?? "Could not start checkout." }, { status: 500 });
  }
}
