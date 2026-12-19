"use client";

import axios from "axios";
import { useSearchParams } from "next/navigation";
import { Suspense, useContext, useState } from "react";
import PageHead, { Notice } from "@/components/custom/PageHead";
import { UserDetailContext } from "@/context/UserDetailContext";
import { CREDIT_PACKS, CREDITS_PER_RUN } from "@/lib/credits";

function Pricing() {
  const { userDetail } = useContext(UserDetailContext);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canceled = useSearchParams().get("canceled");

  const buy = async (packId: string) => {
    setLoading(packId);
    setError(null);
    try {
      const res = await axios.post("/api/checkout/stripe", { packId });
      window.location.href = res.data.url;
    } catch (e: any) {
      setError(e?.response?.data?.error ?? "Could not start checkout.");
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
          Each run costs {CREDITS_PER_RUN} credits. Failed runs are refunded automatically. Self-hosting with Ollama
          needs no credits at all.
        </p>
      </PageHead>

      {canceled && <Notice>Checkout canceled. No charge was made.</Notice>}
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
                ${(pack.amount / 100).toFixed(0)}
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
                {loading === pack.id ? "Redirecting…" : `Buy ${pack.name} →`}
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
