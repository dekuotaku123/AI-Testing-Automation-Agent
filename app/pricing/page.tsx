"use client";

import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useContext, useState } from "react";
import PageHead, { Notice } from "@/components/custom/PageHead";
import { UserDetailContext } from "@/context/UserDetailContext";
import { CREDIT_PACKS, CREDITS_PER_RUN, formatPrice } from "@/lib/credits";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (event: string, cb: (r: any) => void) => void };
  }
}

/** Loads Razorpay's Checkout script once, on first use. */
function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load Razorpay. Check your connection or ad blocker."));
    document.body.appendChild(script);
  });
}

function Pricing() {
  const { userDetail, refreshUser } = useContext(UserDetailContext);
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const canceled = useSearchParams().get("canceled");

  const buy = async (packId: string) => {
    setLoading(packId);
    setError(null);
    setNotice(null);
    try {
      const [{ data: order }] = await Promise.all([axios.post("/api/checkout/razorpay", { packId }), loadRazorpay()]);
      const checkout = new window.Razorpay!({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: "AI Testing Agent",
        description: order.description,
        prefill: order.prefill,
        theme: { color: "#E03E1A" },
        handler: async (response: Record<string, string>) => {
          setLoading(packId);
          try {
            const { data } = await axios.post("/api/checkout/razorpay/verify", response);
            await refreshUser?.();
            if (data.status === "not_paid") {
              setNotice("Payment received. Your credits will appear in a minute, once Razorpay confirms it.");
              setLoading(null);
            } else {
              router.push("/workspace?purchase=success");
            }
          } catch (e: any) {
            setError(e?.response?.data?.error ?? "Payment received, but we could not confirm it yet. Credits will be added automatically.");
            setLoading(null);
          }
        },
        modal: { ondismiss: () => setLoading(null) },
      });
      checkout.on("payment.failed", (r) => {
        setError(r?.error?.description ?? "The payment failed. No money was taken.");
        setLoading(null);
      });
      checkout.open();
    } catch (e: any) {
      setError(e?.response?.data?.error ?? e?.message ?? "Could not start checkout.");
      setLoading(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-12 sm:px-8 sm:py-16">
      <PageHead
        crumb="Ledger / Credits"
        title={
          <>
            Buy <span className="font-serif font-normal italic text-vermilion">credits.</span>
          </>
        }
        aside={
          userDetail && (
            <div className="flex items-baseline gap-2 border border-rule-strong px-4 py-2.5">
              <span className="tabular text-[26px] font-medium leading-none tracking-[-0.03em]">{userDetail.credits}</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-ink">credits left</span>
            </div>
          )
        }
      >
        <p className="mt-3 max-w-2xl text-[15px] text-slate-ink">
          Each run costs {CREDITS_PER_RUN} credits. Failed runs are refunded automatically. Pay securely with UPI,
          cards or netbanking through Razorpay. Self-hosting with Ollama needs no credits at all.
        </p>
      </PageHead>

      {canceled && <Notice>Checkout canceled. No charge was made.</Notice>}
      {notice && <Notice tone="good">{notice}</Notice>}
      {error && <Notice tone="bad">{error}</Notice>}

      <div className="mt-10 grid border-l border-t border-rule-strong md:grid-cols-3">
        {CREDIT_PACKS.map((pack, i) => {
          const popular = "popular" in pack && pack.popular;
          return (
            <div key={pack.id} className={`relative flex flex-col border-b border-r border-rule-strong p-6 ${popular ? "bg-ink text-paper" : "bg-sheet"}`}>
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
                <span className={popular ? "text-[#A39D92]" : "text-slate-ink"}>{String(i + 1).padStart(2, "0")} — Pack</span>
                {popular && <span className="border border-vermilion px-1.5 py-0.5 text-vermilion">Most picked</span>}
              </div>
              <h2 className="mt-8 text-[28px] font-medium tracking-[-0.03em]">{pack.name}</h2>
              <p className="tabular mt-1 text-[64px] font-medium leading-none tracking-[-0.05em]">
                {formatPrice(pack.amount)}
              </p>
              <dl className={`mt-6 border-t font-mono text-[12px] ${popular ? "border-[#3A3833]" : "border-rule"}`}>
                <div className={`flex justify-between border-b py-2 ${popular ? "border-[#3A3833]" : "border-rule"}`}>
                  <dt className={popular ? "text-[#A39D92]" : "text-slate-ink"}>Credits</dt>
                  <dd className="tabular">{pack.credits.toLocaleString("en-US")}</dd>
                </div>
                <div className={`flex justify-between border-b py-2 ${popular ? "border-[#3A3833]" : "border-rule"}`}>
                  <dt className={popular ? "text-[#A39D92]" : "text-slate-ink"}>Runs</dt>
                  <dd>{pack.blurb}</dd>
                </div>
              </dl>
              <button
                onClick={() => buy(pack.id)}
                disabled={loading !== null}
                className={`mt-8 h-11 border font-mono text-[11px] uppercase tracking-[0.12em] transition-colors disabled:opacity-50 ${
                  popular
                    ? "border-vermilion bg-vermilion text-cream hover:bg-[#C4341A]"
                    : "border-rule-strong text-ink hover:bg-ink hover:text-paper"
                }`}
              >
                {loading === pack.id ? "Opening checkout…" : `Buy ${pack.name} →`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense>
      <Pricing />
    </Suspense>
  );
}
