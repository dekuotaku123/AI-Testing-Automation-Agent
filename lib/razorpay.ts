import { createHmac, timingSafeEqual } from "node:crypto";
import { sql } from "drizzle-orm";
import { db, payments, users } from "@/db";

/**
 * Razorpay over its REST API (https://razorpay.com/docs/api/): creating and
 * reading orders is two HTTPS calls, so no SDK is needed.
 */
const API = "https://api.razorpay.com/v1";

export type RazorpayOrder = {
  id: string;
  amount: number;
  amount_paid: number;
  currency: string;
  status: "created" | "attempted" | "paid";
  notes: Record<string, string> | [];
};

function credentials() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new Error("Payments are not configured (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET).");
  return { keyId, keySecret };
}

async function call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const { keyId, keySecret } = credentials();
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Razorpay error (${res.status}): ${data?.error?.description ?? "request failed"}`);
  return data as T;
}

export function razorpayKeyId() {
  return credentials().keyId;
}

export function createOrder(input: { amount: number; currency: string; receipt: string; notes: Record<string, string> }) {
  return call<RazorpayOrder>("POST", "/orders", input);
}

export function fetchOrder(orderId: string) {
  return call<RazorpayOrder>("GET", `/orders/${encodeURIComponent(orderId)}`);
}

function hmacMatches(payload: string, secret: string, signature: string) {
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature || "");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Signature Checkout returns to the browser: HMAC-SHA256(order_id|payment_id, key secret). */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  return hmacMatches(`${orderId}|${paymentId}`, credentials().keySecret, signature);
}

/** Signature on webhook calls: HMAC-SHA256(raw body, webhook secret). */
export function verifyWebhookSignature(rawBody: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return false;
  return hmacMatches(rawBody, secret, signature);
}

/**
 * Adds a paid order's credits to its user, exactly once. The amounts come from
 * the order as Razorpay stores it (its notes were set by our server), never
 * from the browser. Safe to call from both the checkout callback and the webhook.
 */
export async function creditPaidOrder(order: RazorpayOrder): Promise<"credited" | "already" | "not_paid"> {
  if (order.status !== "paid") return "not_paid";
  const notes = Array.isArray(order.notes) ? {} : order.notes;
  const userId = Number(notes.userId);
  const credits = Number(notes.credits);
  if (!userId || !(credits > 0)) throw new Error(`Order ${order.id} has no credit details`);

  // One statement, so recording the payment and adding the credits happen together or not at all.
  // The unique order id makes it idempotent: a second call inserts nothing and so adds nothing.
  const amount = order.amount_paid || order.amount;
  const result = await db.execute(sql`
    with recorded as (
      insert into ${payments} (user_id, order_id, credits, amount, currency)
      values (${userId}, ${order.id}, ${credits}, ${amount}, ${order.currency})
      on conflict (order_id) do nothing
      returning user_id, credits
    )
    update ${users} set credits = ${users.credits} + recorded.credits
    from recorded where ${users.id} = recorded.user_id
    returning ${users.id}
  `);
  return result.rows.length > 0 ? "credited" : "already";
}
