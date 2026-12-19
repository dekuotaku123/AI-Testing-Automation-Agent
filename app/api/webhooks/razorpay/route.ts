import { NextResponse } from "next/server";
import { creditPaidOrder, verifyWebhookSignature, type RazorpayOrder } from "@/lib/razorpay";

/**
 * Razorpay webhook (subscribe to the `order.paid` event). The backup path for
 * crediting: it fires even if the buyer closed the tab before Checkout returned.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? "")) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(raw);
  if (event.event === "order.paid") {
    const order = event.payload?.order?.entity as RazorpayOrder | undefined;
    if (order) {
      try {
        await creditPaidOrder(order);
      } catch (err) {
        console.error("Razorpay webhook crediting failed", err);
        // A non-2xx makes Razorpay retry the webhook later.
        return NextResponse.json({ error: "Crediting failed" }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}
