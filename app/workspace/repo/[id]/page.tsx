"use client";

import axios from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useContext, useEffect, useState } from "react";
import StatusBadge, { isActiveStatus } from "@/components/custom/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UserDetailContext } from "@/context/UserDetailContext";
import { CREDITS_PER_RUN } from "@/lib/credits";

type Run = {
  id: number;
  status: string;
  summary: string | null;
  prUrl: string | null;
  error: string | null;
  openPr: boolean;
  createdAt: string;
};

type Repo = { id: number; fullName: string; description: string | null; htmlUrl: string | null; language: string | null };

export default function RepoPage() {
  const { id } = useParams<{ id: string }>();
  const { userDetail, refreshUser } = useContext(UserDetailContext);
  const [repo, setRepo] = useState<Repo | null>(null);
  const [runs, setRuns] = useState<Run[]>([]);
  const [openPr, setOpenPr] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [repoList, runList] = await Promise.all([
      axios.get("/api/user-repo"),
      axios.get(`/api/test-runs?repoId=${id}`),
    ]);
    setRepo(repoList.data.find((r: Repo) => String(r.id) === id) ?? null);
    setRuns(runList.data);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // Poll while a run is in progress.
  const hasActive = runs.some((r) => isActiveStatus(r.status));
  useEffect(() => {
    if (!hasActive) return;
    const t = setInterval(load, 3000);
    return () => clearInterval(t);
  }, [hasActive, load]);

  // Credits change when a run finishes (refund on failure).
  useEffect(() => {
    if (!hasActive) refreshUser?.();
  }, [hasActive, refreshUser]);

  const startRun = async () => {
    setStarting(true);
    setError(null);
    try {
      await axios.post("/api/test-runs", { repoId: Number(id), openPr });
      await Promise.all([load(), refreshUser?.()]);
    } catch (e: any) {
      setError(e?.response?.data?.error ?? "Could not start the agent.");
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl p-10">
      <Link href="/workspace" className="text-sm text-muted-foreground hover:text-foreground">
        ← Back to workspace
      </Link>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight">{repo?.fullName ?? "Repository"}</h1>
          <p className="mt-1 text-muted-foreground">{repo?.description || "No description"}</p>
        </div>
        {repo?.htmlUrl && (
          <a href={repo.htmlUrl} target="_blank" className="text-sm text-brand underline">
            View on GitHub
          </a>
        )}
      </div>

      <Card className="mt-6 rounded-3xl border border-border bg-card p-6 ">
        <h2 className="text-lg font-bold">Generate tests</h2>
        <p className="text-sm text-muted-foreground">
          The agent reads the repository, picks the files where tests matter most, writes unit tests with your
          project&apos;s test framework, then reviews and fixes its own work.
        </p>
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={openPr} onChange={(e) => setOpenPr(e.target.checked)} />
          Open a pull request with the generated tests
        </label>
        <div className="mt-3 flex items-center gap-4">
          <Button onClick={startRun} disabled={starting || hasActive || !userDetail}>
            {hasActive ? "Agent is running…" : starting ? "Starting…" : "Run AI test agent"}
          </Button>
          <span className="text-xs text-muted-foreground">
            Costs {CREDITS_PER_RUN} credits · you have {userDetail?.credits ?? "…"}
          </span>
        </div>
        {error && (
          <p className="text-sm text-destructive">
            {error} {error.includes("credits") && <Link href="/pricing" className="underline">Buy credits</Link>}
          </p>
        )}
      </Card>

      <h2 className="mt-12 text-xl font-black uppercase tracking-tight">Run history</h2>
      <div className="mt-3 space-y-3">
        {runs.length === 0 && <p className="text-sm text-muted-foreground">No runs yet.</p>}
        {runs.map((run) => (
          <Link key={run.id} href={`/workspace/runs/${run.id}`} className="block">
            <Card className="rounded-3xl border border-border bg-card p-4 hover:border-brand/40">
              <div className="flex items-center justify-between">
                <span className="font-medium">Run #{run.id}</span>
                <StatusBadge status={run.status} />
              </div>
              <p className="text-sm text-muted-foreground">
                {run.error ?? run.summary ?? (isActiveStatus(run.status) ? "Working…" : "")}
              </p>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{new Date(run.createdAt).toLocaleString()}</span>
                {run.prUrl && <span className="text-brand">Pull request opened</span>}
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
