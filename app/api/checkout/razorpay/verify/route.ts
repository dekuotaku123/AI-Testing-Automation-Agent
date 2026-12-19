import { NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/auth-user";
import { creditPaidOrder, fetchOrder, verifyPaymentSignature } from "@/lib/razorpay";

/**
 * Called by the browser when Checkout reports success. Checks Razorpay's
 * signature, then credits the order as Razorpay records it. The webhook does
 * the same, so a closed tab never loses a payment.
 */
export async function POST(req: Request) {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const orderId = String(body.razorpay_order_id ?? "");
  const paymentId = String(body.razorpay_payment_id ?? "");
  const signature = String(body.razorpay_signature ?? "");
  if (!orderId || !paymentId || !verifyPaymentSignature(orderId, paymentId, signature)) {
    return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
  }

  try {
    const order = await fetchOrder(orderId);
    const notes = Array.isArray(order.notes) ? {} : order.notes;
    if (Number(notes.userId) !== user.id) {
      return NextResponse.json({ error: "This payment belongs to another account." }, { status: 403 });
    }
    const result = await creditPaidOrder(order);
    // "not_paid": authorized but not captured yet; the webhook credits it once Razorpay captures it.
    return NextResponse.json({ status: result });
  } catch (err: any) {
    console.error("Razorpay verify failed", err);
    return NextResponse.json({ error: "Payment received, but crediting failed. It will be retried automatically." }, { status: 500 });
  }
}
