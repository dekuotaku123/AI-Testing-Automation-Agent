"use client";

import axios from "axios";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useContext, useEffect, useState } from "react";
import StatusBadge, { isActiveStatus } from "@/components/custom/StatusBadge";
import { Button } from "@/components/ui/button";
import PageHead, { Panel } from "@/components/custom/PageHead";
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
    try {
      const [repoList, runList] = await Promise.all([
        axios.get("/api/user-repo"),
        axios.get(`/api/test-runs?repoId=${id}`),
      ]);
      setRepo(repoList.data.find((r: Repo) => String(r.id) === id) ?? null);
      setRuns(runList.data);
    } catch {
      // A poll can briefly fail (e.g. a 401 while Clerk refreshes the session): keep what is shown, the next poll retries.
    }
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
    <div className="mx-auto max-w-[1120px] px-4 py-12 sm:px-8 sm:py-16">
      <PageHead
        crumb="Workspace"
        crumbHref="/workspace"
        title={repo?.fullName ?? "Repository"}
        aside={
          repo?.htmlUrl && (
            <a
              href={repo.htmlUrl}
              target="_blank"
              className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate-ink underline-offset-4 hover:text-vermilion hover:underline"
            >
              View on GitHub ↗
            </a>
          )
        }
      >
        <p className="mt-3 max-w-2xl text-[15px] text-slate-ink">{repo?.description || "No description"}</p>
      </PageHead>

      <Panel label="Run — Generate tests" className="mt-10">
        <div className="grid gap-6 p-5 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="text-[15px] leading-relaxed text-ink">
              The agent reads the repository, picks the files where tests matter most, writes unit tests with your
              project&apos;s test framework, then reviews and fixes its own work.
            </p>
            <label className="mt-4 flex cursor-pointer items-center gap-3 text-[14px] text-ink">
              <input
                type="checkbox"
                checked={openPr}
                onChange={(e) => setOpenPr(e.target.checked)}
                className="h-4 w-4 appearance-none border border-rule-strong checked:bg-ink checked:shadow-[inset_0_0_0_3px_var(--bg-card)]"
              />
              Open a pull request with the generated tests
            </label>
          </div>
          <div className="flex flex-col items-start gap-2 md:col-span-5 md:items-end">
            <Button size="lg" onClick={startRun} disabled={starting || hasActive || !userDetail}>
              {hasActive ? "Agent is running…" : starting ? "Starting…" : "Run the agent →"}
            </Button>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate-ink">
              Costs {CREDITS_PER_RUN} credits · you have <span className="tabular text-ink">{userDetail?.credits ?? "…"}</span>
            </span>
          </div>
        </div>
        {error && (
          <p className="border-t border-rule px-5 py-3 text-[14px] text-vermilion">
            {error}{" "}
            {error.includes("credits") && (
              <Link href="/pricing" className="underline underline-offset-4">
                Buy credits
              </Link>
            )}
          </p>
        )}
      </Panel>

      <div className="mt-14">
        <div className="flex items-center justify-between border-b border-rule-strong pb-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-ink">
          <span>Run history</span>
          <span className="tabular">{String(runs.length).padStart(2, "0")}</span>
        </div>
        {runs.length === 0 && <p className="py-6 font-mono text-[12px] text-slate-ink">No runs yet.</p>}
        <ul>
          {runs.map((run) => (
            <li key={run.id}>
              <Link
                href={`/workspace/runs/${run.id}`}
                className="grid gap-2 border-b border-rule py-4 transition-colors hover:bg-stone sm:grid-cols-12 sm:items-center sm:px-3"
              >
                <span className="font-mono text-[13px] text-ink sm:col-span-2">R-{String(run.id).padStart(4, "0")}</span>
                <span className="min-w-0 truncate text-[14px] text-slate-ink sm:col-span-6">
                  {run.error ?? run.summary ?? (isActiveStatus(run.status) ? "Working…" : "")}
                </span>
                <span className="font-mono text-[10.5px] text-slate-ink sm:col-span-2">
                  {new Date(run.createdAt).toLocaleString()}
                </span>
                <span className="flex items-center gap-2 sm:col-span-2 sm:justify-end">
                  {run.prUrl && <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-forest">PR</span>}
                  <StatusBadge status={run.status} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
