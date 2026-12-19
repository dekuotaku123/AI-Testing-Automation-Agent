"use client";

import axios from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import StatusBadge, { isActiveStatus } from "@/components/custom/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
    const res = await axios.get(`/api/test-runs/${id}`);
    setRun(res.data);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!run || !isActiveStatus(run.status)) return;
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [run, load]);

  if (!run) return <div className="mx-auto max-w-5xl p-10 text-muted-foreground">Loading run…</div>;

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
    <div className="mx-auto max-w-5xl p-10">
      {run.repo && (
        <Link href={`/workspace/repo/${run.repo.id}`} className="text-sm text-muted-foreground hover:text-foreground">
          ← {run.repo.fullName}
        </Link>
      )}

      <div className="mt-4 flex items-center justify-between">
        <h1 className="text-3xl font-black uppercase tracking-tight">Run #{run.id}</h1>
        <StatusBadge status={run.status} />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Started {new Date(run.createdAt).toLocaleString()}</p>

      {/* Progress */}
      <ol className="mt-6 flex flex-wrap gap-2">
        {STEPS.map((s, i) => {
          const done = run.status === "completed" || (currentStep > -1 && i < currentStep);
          const active = i === currentStep && isActiveStatus(run.status);
          return (
            <li
              key={s.key}
              className={`rounded-full border px-3 py-1 text-xs ${
                done
                  ? "border-brand bg-brand font-semibold text-primary-foreground"
                  : active
                    ? "border-brand/50 bg-brand/10 text-brand"
                    : "border-border text-muted-foreground"
              }`}
            >
              {i + 1}. {s.label}
            </li>
          );
        })}
      </ol>

      {run.error && <p className="mt-6 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">{run.error} Credits were refunded.</p>}

      {run.summary && (
        <Card className="mt-6 rounded-3xl border border-border bg-card p-6">
          <p>{run.summary}</p>
          {run.prUrl && (
            <a href={run.prUrl} target="_blank">
              <Button className="mt-2 w-fit">View pull request</Button>
            </a>
          )}
        </Card>
      )}

      {run.plan && (
        <Card className="mt-6 rounded-3xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold">Test plan</h2>
          <div className="grid gap-2 text-sm sm:grid-cols-3">
            <div><span className="text-muted-foreground">Language:</span> {run.plan.language}</div>
            <div><span className="text-muted-foreground">Framework:</span> {run.plan.framework}</div>
            <div>
              <span className="text-muted-foreground">Run with:</span> <code className="rounded bg-muted px-1">{run.plan.runCommand}</code>
            </div>
          </div>
          {run.plan.setupNotes && <p className="text-sm text-muted-foreground">Setup: {run.plan.setupNotes}</p>}
          <ul className="mt-2 space-y-1 text-sm">
            {run.plan.targets.map((t) => (
              <li key={t.path}>
                <code className="text-brand">{t.path}</code> <span className="text-muted-foreground">— {t.reason}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {run.review && (
        <Card className="mt-6 rounded-3xl border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">AI review</h2>
            <span className="text-2xl font-bold text-brand">{run.review.score}/100</span>
          </div>
          <p className="text-sm text-muted-foreground">{run.review.coverageNotes}</p>
          {run.review.issues.length > 0 && (
            <>
              <h3 className="mt-2 text-sm font-medium">Issues found and fixed</h3>
              <ul className="list-disc pl-5 text-sm text-muted-foreground">
                {run.review.issues.map((i, idx) => (
                  <li key={idx}>{i}</li>
                ))}
              </ul>
            </>
          )}
        </Card>
      )}

      {files.length > 0 && file && (
        <Card className="mt-6 overflow-hidden rounded-3xl border border-border bg-card p-0">
          <div className="flex flex-wrap gap-1 border-b bg-muted p-2">
            {files.map((f, i) => (
              <button
                key={f.path}
                onClick={() => setSelected(i)}
                className={`rounded px-2 py-1 font-mono text-xs ${i === selected ? "bg-card shadow" : "text-muted-foreground hover:bg-card"}`}
              >
                {f.path.split("/").pop()}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between px-4 pt-3">
            <div>
              <p className="font-mono text-sm">{file.path}</p>
              <p className="text-xs text-muted-foreground">
                Covers <code>{file.sourcePath}</code>: {file.description}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await navigator.clipboard.writeText(file.content);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
              >
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button size="sm" variant="outline" onClick={download}>
                Download
              </Button>
            </div>
          </div>
          <pre className="m-4 max-h-[600px] overflow-auto rounded-lg border border-border bg-[#070905] p-4 font-mono text-xs leading-5 text-foreground">
            <code>{file.content}</code>
          </pre>
        </Card>
      )}
    </div>
  );
}
