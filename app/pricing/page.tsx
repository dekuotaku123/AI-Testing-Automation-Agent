"use client";

import axios from "axios";
import { useSearchParams } from "next/navigation";
import { Suspense, useContext, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
    <div className="mx-auto max-w-5xl p-10">
      <h1 className="text-center text-4xl font-black uppercase tracking-tight">Buy credits</h1>
      <p className="mt-2 text-center text-muted-foreground">
        Each AI test run costs {CREDITS_PER_RUN} credits. Failed runs are refunded automatically.
        {userDetail && <> You have <strong>{userDetail.credits}</strong> credits.</>}
      </p>
      {canceled && <p className="mt-4 text-center text-sm text-muted-foreground">Checkout canceled. No charge was made.</p>}
      {error && <p className="mt-4 text-center text-sm text-destructive">{error}</p>}

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {CREDIT_PACKS.map((pack) => (
          <Card
            key={pack.id}
            className={`rounded-3xl border bg-card p-6 ${
              "popular" in pack && pack.popular ? "border-brand ring-2 ring-brand" : "border-border"
            }`}
          >
            {"popular" in pack && pack.popular && (
              <span className="w-fit rounded-full bg-brand px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-primary-foreground">Most popular</span>
            )}
            <h2 className="text-xl font-semibold">{pack.name}</h2>
            <p className="text-4xl font-bold">${(pack.amount / 100).toFixed(0)}</p>
            <p className="text-muted-foreground">
              {pack.credits.toLocaleString()} credits · {pack.blurb}
            </p>
            <Button className="mt-4" onClick={() => buy(pack.id)} disabled={loading !== null}>
              {loading === pack.id ? "Redirecting…" : `Buy ${pack.name}`}
            </Button>
          </Card>
        ))}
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
