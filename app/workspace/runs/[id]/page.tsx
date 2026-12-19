"use client";

import axios from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import StatusBadge, { isActiveStatus } from "@/components/custom/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import PageHead, { Notice, Panel } from "@/components/custom/PageHead";
import type { GeneratedTestFile, TestPlan, TestReview } from "@/db/schema";

type RunDetail = {
  id: number;
  status: string;
  plan: TestPlan | null;
  files: GeneratedTestFile[] | null;
  review: TestReview | null;
  summary: string | null;
  prUrl: string | null;
  branch: string | null;
  error: string | null;
  creditsUsed: number;
  createdAt: string;
  completedAt: string | null;
  repo: { id: number; fullName: string } | null;
};

const STEPS = [
  { key: "analyzing", label: "Analyze repository" },
  { key: "generating", label: "Write tests" },
  { key: "reviewing", label: "Self-review & fix" },
  { key: "opening_pr", label: "Open pull request" },
  { key: "completed", label: "Done" },
];

export default function RunPage() {
  const { id } = useParams<{ id: string }>();
  const [run, setRun] = useState<RunDetail | null>(null);
  const [selected, setSelected] = useState(0);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await axios.get(`/api/test-runs/${id}`);
      setRun(res.data);
    } catch {
      // A poll can briefly fail (e.g. a 401 while Clerk refreshes the session): keep what is shown, the next poll retries.
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    // Poll while the run is active, and keep retrying if the first load failed.
    if (run && !isActiveStatus(run.status)) return;
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [run, load]);

  if (!run) return <div className="mx-auto max-w-[1120px] px-4 py-16 font-mono text-[12px] text-slate-ink sm:px-8">Loading run…</div>;

  const files = run.files ?? [];
  const file = files[selected];
  const currentStep = STEPS.findIndex((s) => s.key === run.status);

  const download = () => {
    const blob = new Blob([file.content], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file.path.split("/").pop() ?? "test.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-12 sm:px-8 sm:py-16">
      <PageHead
        crumb={run.repo?.fullName ?? "Workspace"}
        crumbHref={run.repo ? `/workspace/repo/${run.repo.id}` : "/workspace"}
        title={
          <>
            Run <span className="font-serif font-normal italic text-vermilion">R-{String(run.id).padStart(4, "0")}</span>
          </>
        }
        aside={<StatusBadge status={run.status} />}
      >
        <p className="mt-3 font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate-ink">
          Started {new Date(run.createdAt).toLocaleString()} · {run.creditsUsed} credits
        </p>
      </PageHead>

      {/* Progress */}
      <ol className="mt-10 grid grid-cols-2 border-l border-t border-rule-strong sm:grid-cols-5">
        {STEPS.map((s, i) => {
          const done = run.status === "completed" || (currentStep > -1 && i < currentStep);
          const active = i === currentStep && isActiveStatus(run.status);
          return (
            <li
              key={s.key}
              className={`relative border-b border-r border-rule-strong px-4 py-3 ${done ? "bg-ink text-paper" : active ? "bg-stone text-ink" : "text-slate-ink"} ${i === 4 ? "col-span-2 sm:col-span-1" : ""}`}
            >
              <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] opacity-70">
                {String(i + 1).padStart(2, "0")}
                {active && <span className="pulse-dot h-1.5 w-1.5 bg-vermilion" />}
              </span>
              <span className="mt-1 block text-[14px] font-medium">{s.label}</span>
              {active && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-vermilion" />}
            </li>
          );
        })}
      </ol>

      {run.error && <Notice tone="bad">{run.error} Credits were refunded.</Notice>}

      {run.summary && (
        <Panel label="Summary" className="mt-8">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[15px] leading-relaxed text-ink">{run.summary}</p>
            {run.prUrl && (
              <a href={run.prUrl} target="_blank" className={buttonVariants({ className: "shrink-0" })}>
                View pull request ↗
              </a>
            )}
          </div>
        </Panel>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {run.plan && (
          <Panel label="Test plan" className={run.review ? "lg:col-span-7" : "lg:col-span-12"}>
            <dl className="grid border-b border-rule sm:grid-cols-3">
              {[
                ["Language", run.plan.language],
                ["Framework", run.plan.framework],
                ["Run with", run.plan.runCommand],
              ].map(([k, v], i) => (
                <div key={k} className={`px-5 py-3 ${i > 0 ? "border-t border-rule sm:border-l sm:border-t-0" : ""}`}>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink">{k}</dt>
                  <dd className="mt-1 break-words font-mono text-[13px] text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            {run.plan.setupNotes && <p className="border-b border-rule px-5 py-3 text-[13.5px] text-slate-ink">Setup: {run.plan.setupNotes}</p>}
            <ul>
              {run.plan.targets.map((t, i) => (
                <li key={t.path} className={`px-5 py-3 ${i > 0 ? "border-t border-rule" : ""}`}>
                  <code className="break-all font-mono text-[12.5px] text-ink">{t.path}</code>
                  <p className="text-[13.5px] text-slate-ink">{t.reason}</p>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        {run.review && (
          <Panel label="Review gate" className={run.plan ? "lg:col-span-5" : "lg:col-span-12"}>
            <div className="flex items-end justify-between border-b border-rule px-5 py-5">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink">Self-review score</span>
              <span className="tabular text-[44px] font-medium leading-none tracking-[-0.04em] text-ink">
                {run.review.score}
                <span className="text-[18px] text-slate-ink">/100</span>
              </span>
            </div>
            <div className="mx-5 mt-4 h-[6px] border border-rule-strong">
              <div className={`h-full ${run.review.score >= 80 ? "bg-forest" : "bg-vermilion"}`} style={{ width: `${run.review.score}%` }} />
            </div>
            <p className="px-5 pt-4 text-[14px] leading-relaxed text-slate-ink">{run.review.coverageNotes}</p>
            {run.review.issues.length > 0 && (
              <div className="px-5 pb-5 pt-4">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink">Issues found and fixed</h3>
                <ul className="mt-2 space-y-1.5 text-[13.5px] text-ink">
                  {run.review.issues.map((issue, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-[8px] h-1 w-1 shrink-0 bg-vermilion" />
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Panel>
        )}
      </div>

      {files.length > 0 && file && (
        <section className="mt-8 border border-[#3A3833] bg-[#161513] text-cream">
          <div className="workbench-scroll flex overflow-x-auto border-b border-[#3A3833]">
            {files.map((f, i) => (
              <button
                key={f.path}
                onClick={() => setSelected(i)}
                className={`shrink-0 border-r border-[#3A3833] px-4 py-2.5 font-mono text-[11px] transition-colors ${
                  i === selected ? "bg-[#1F1E1B] text-cream shadow-[inset_0_-2px_0_#E03E1A]" : "text-[#A39D92] hover:text-cream"
                }`}
              >
                {f.path.split("/").pop()}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3 border-b border-[#2F2D29] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="break-all font-mono text-[12.5px] text-cream">{file.path}</p>
              <p className="text-[12.5px] text-[#A39D92]">
                Covers <code className="font-mono">{file.sourcePath}</code>: {file.description}
              </p>
            </div>
            <div className="flex shrink-0 font-mono text-[10px] uppercase tracking-[0.12em]">
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(file.content);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="border border-[#3A3833] px-3 py-2 text-[#D6D0C4] hover:bg-[#1F1E1B]"
              >
                {copied ? "Copied" : "Copy"}
              </button>
              <button onClick={download} className="border border-l-0 border-[#3A3833] px-3 py-2 text-[#D6D0C4] hover:bg-[#1F1E1B]">
                Download
              </button>
            </div>
          </div>
          <pre className="workbench-scroll max-h-[600px] overflow-auto p-4 font-mono text-[12px] leading-[1.65] text-[#E6E1D6]">
            <code>{file.content}</code>
          </pre>
        </section>
      )}
    </div>
  );
}
