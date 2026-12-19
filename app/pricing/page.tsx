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
      <h1 className="text-center text-4xl font-medium">Buy credits</h1>
      <p className="mt-2 text-center text-gray-500">
        Each AI test run costs {CREDITS_PER_RUN} credits. Failed runs are refunded automatically.
        {userDetail && <> You have <strong>{userDetail.credits}</strong> credits.</>}
      </p>
      {canceled && <p className="mt-4 text-center text-sm text-gray-500">Checkout canceled. No charge was made.</p>}
      {error && <p className="mt-4 text-center text-sm text-red-600">{error}</p>}

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {CREDIT_PACKS.map((pack) => (
          <Card
            key={pack.id}
            className={`rounded-2xl border bg-white p-6 shadow-sm ${
              "popular" in pack && pack.popular ? "border-blue-500 ring-2 ring-blue-500" : "border-gray-200"
            }`}
          >
            {"popular" in pack && pack.popular && (
              <span className="w-fit rounded-full bg-blue-100 px-2 text-xs font-medium text-blue-700">Most popular</span>
            )}
            <h2 className="text-xl font-semibold">{pack.name}</h2>
            <p className="text-4xl font-bold">${(pack.amount / 100).toFixed(0)}</p>
            <p className="text-gray-600">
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
