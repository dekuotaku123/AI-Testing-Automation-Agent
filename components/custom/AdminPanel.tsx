"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import PageHead, { Notice, Panel } from "@/components/custom/PageHead";

type Settings = {
  aiEnabled: boolean;
  updatedBy: string | null;
  updatedAt: string | null;
  provider: string;
  model?: string;
  baseUrl?: string;
  keySet: boolean | null;
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-rule px-5 py-3 last:border-0">
      <dt className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-ink">{label}</dt>
      <dd className="min-w-0 truncate text-right font-mono text-[13px] text-ink">{children}</dd>
    </div>
  );
}

export default function AdminPanel() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    axios
      .get("/api/admin/settings")
      .then((r) => setSettings(r.data))
      .catch((e) => setError(e?.response?.data?.error ?? "Could not load settings."));
  }, []);

  const toggle = async () => {
    if (!settings) return;
    setSaving(true);
    setError(null);
    try {
      const r = await axios.post("/api/admin/settings", { aiEnabled: !settings.aiEnabled });
      setSettings(r.data);
    } catch (e: any) {
      setError(e?.response?.data?.error ?? "Could not save the setting.");
    } finally {
      setSaving(false);
    }
  };

  const on = settings?.aiEnabled ?? false;

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-12 sm:px-8 sm:py-16">
      <PageHead
        crumb="Admin / Controls"
        title={
          <>
            Control <span className="font-serif font-normal italic text-vermilion">room.</span>
          </>
        }
      >
        <p className="mt-3 max-w-2xl text-[15px] text-slate-ink">
          The AI switch gates every request to the model provider. While it is off, new runs are refused and runs in
          progress stop before their next model call, with their credits refunded.
        </p>
      </PageHead>

      {error && <Notice tone="bad">{error}</Notice>}

      <div className="mt-10 grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel label="AI requests — master switch">
          <div className="flex flex-wrap items-center justify-between gap-6 p-6">
            <div className="min-w-0">
              <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-slate-ink">
                <span className={`h-2 w-2 ${!settings ? "bg-rule-strong" : on ? "bg-forest" : "bg-vermilion"}`} />
                {!settings ? "Loading…" : on ? "Live" : "Halted"}
              </p>
              <p className="mt-3 text-[40px] font-medium leading-none tracking-[-0.04em] text-ink">
                {!settings ? "—" : on ? "On" : "Off"}
              </p>
              <p className="mt-3 text-[14px] text-slate-ink">
                {!settings
                  ? " "
                  : on
                    ? "Users can start runs. Each run spends from the API key."
                    : "No requests are sent with the API key."}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={on}
              aria-label="AI requests"
              onClick={toggle}
              disabled={!settings || saving}
              className={`relative h-12 w-24 shrink-0 border border-rule-strong transition-colors disabled:opacity-50 ${
                on ? "bg-ink" : "bg-paper"
              }`}
            >
              <span
                className={`absolute top-1 h-[38px] w-[42px] transition-all ${
                  on ? "left-[calc(100%-46px)] bg-vermilion" : "left-1 bg-rule-strong"
                }`}
              />
            </button>
          </div>
          {settings?.updatedAt && (
            <p className="border-t border-rule px-6 py-3 font-mono text-[11px] text-slate-ink">
              Last changed {new Date(settings.updatedAt).toLocaleString()}
              {settings.updatedBy ? ` by ${settings.updatedBy}` : ""}
            </p>
          )}
        </Panel>

        <Panel label="Provider">
          <dl>
            <Row label="Backend">{settings?.provider ?? "…"}</Row>
            <Row label="Model">{settings?.model ?? "…"}</Row>
            {settings?.baseUrl && <Row label="Endpoint">{settings.baseUrl.replace(/^https?:\/\//, "")}</Row>}
            <Row label="API key">
              {!settings ? "…" : settings.keySet === null ? "not needed (local)" : settings.keySet ? "set" : "missing"}
            </Row>
          </dl>
        </Panel>
      </div>
    </div>
  );
}
