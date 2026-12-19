"use client";

import { UserDetailContext } from "@/context/UserDetailContext";
import axios from "axios";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useContext, useEffect, useState } from "react";
import { Button, buttonVariants } from "../ui/button";
import PageHead, { Notice, Panel } from "./PageHead";
import EmptyWorkspace from "./EmptyWorkspace";
import RepoDialog from "./RepoDialog";
import StatusBadge from "./StatusBadge";

type WorkspaceRepo = {
  id: number;
  fullName: string;
  description: string | null;
  language: string | null;
  private: number | null;
  latestRun: { id: number; status: string; createdAt: string } | null;
};

const ERRORS: Record<string, string> = {
  missing_code: "GitHub did not return an authorization code.",
  invalid_state: "The GitHub sign-in expired or was tampered with. Please try again.",
  token_exchange_failed: "Could not complete GitHub sign-in. Check the OAuth app settings.",
};

function WorkspaceBody() {
  const { userDetail, refreshUser } = useContext(UserDetailContext);
  const [repos, setRepos] = useState<WorkspaceRepo[] | null>(null);
  const params = useSearchParams();
  const error = params.get("error");
  const purchased = params.get("purchase") === "success";
  const connected = !!userDetail?.githubConnected;

  const loadRepos = useCallback(async () => {
    try {
      const result = await axios.get("/api/user-repo");
      setRepos(result.data);
    } catch {
      // Keep the current list; an empty list on a first-load failure beats a stuck "Loading…".
      setRepos((prev) => prev ?? []);
    }
  }, []);

  useEffect(() => {
    if (userDetail) loadRepos();
  }, [userDetail, loadRepos]);

  useEffect(() => {
    // Credits can land a moment after the redirect when the Razorpay webhook does the crediting.
    if (purchased) {
      const t = setTimeout(() => refreshUser?.(), 2000);
      return () => clearTimeout(t);
    }
  }, [purchased, refreshUser]);

  const removeRepo = async (id: number) => {
    if (!confirm("Remove this repository and its run history from the workspace?")) return;
    try {
      await axios.delete(`/api/user-repo?id=${id}`);
    } catch {
      alert("Could not remove the repository. Try again.");
    }
    loadRepos();
  };

  return (
    <div>
      <PageHead
        crumb="Workspace / Repositories"
        title={
          <>
            Your <span className="font-serif font-normal italic text-vermilion">bench.</span>
          </>
        }
        aside={
          <div className="flex items-baseline gap-2 border border-rule-strong px-4 py-2.5">
            <span className="tabular text-[26px] font-medium leading-none tracking-[-0.03em]">{userDetail?.credits ?? "…"}</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-ink">credits left</span>
          </div>
        }
      />

      {error && <Notice tone="bad">{ERRORS[error] ?? "Something went wrong."}</Notice>}
      {purchased && <Notice tone="good">Payment received. Your credits will appear in a moment.</Notice>}

      <Panel label={connected ? "Source — GitHub · connected" : "Source — GitHub · not connected"} className="mt-8">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className={`h-2.5 w-2.5 shrink-0 ${connected ? "pulse-dot bg-forest" : "bg-vermilion"}`} />
            <div>
              <h2 className="text-[20px] font-medium tracking-[-0.02em] text-ink">
                {connected ? "GitHub connected" : "Connect GitHub"}
              </h2>
              <p className="text-[14px] text-slate-ink">
                {connected
                  ? "Add a repository, then let the agent write tests for it."
                  : "Grant access so the agent can read your code and open pull requests."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {connected ? (
              <>
                <a
                  href="/api/github"
                  className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-slate-ink underline-offset-4 hover:text-ink hover:underline"
                >
                  Reconnect
                </a>
                <RepoDialog onAdded={loadRepos} />
              </>
            ) : (
              <Button onClick={() => (window.location.href = "/api/github")} disabled={!userDetail}>
                Connect GitHub
              </Button>
            )}
          </div>
        </div>
      </Panel>

      <div className="mt-12">
        <div className="flex items-center justify-between border-b border-rule-strong pb-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-ink">
          <span>Repositories</span>
          <span className="tabular">{repos ? String(repos.length).padStart(2, "0") : "--"}</span>
        </div>
        {repos === null ? (
          <p className="py-6 font-mono text-[12px] text-slate-ink">Loading repositories…</p>
        ) : repos.length === 0 ? (
          <div className="border-x border-b border-rule-strong">
            <EmptyWorkspace connected={connected} />
          </div>
        ) : (
          <ul>
            {repos.map((repo, i) => (
              <li
                key={repo.id}
                className="group grid gap-3 border-b border-rule py-5 transition-colors hover:bg-stone sm:grid-cols-12 sm:items-center sm:px-3"
              >
                <span className="hidden font-mono text-[11px] text-slate-ink sm:col-span-1 sm:block">{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0 sm:col-span-6">
                  <Link href={`/workspace/repo/${repo.id}`} className="block truncate text-[19px] font-medium tracking-[-0.02em] text-ink hover:text-vermilion">
                    {repo.fullName}
                  </Link>
                  <p className="truncate text-[13.5px] text-slate-ink">{repo.description || "No description"}</p>
                </div>
                <div className="flex items-center gap-3 sm:col-span-3">
                  {repo.latestRun ? (
                    <StatusBadge status={repo.latestRun.status} />
                  ) : (
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink">No runs yet</span>
                  )}
                  {repo.language && <span className="font-mono text-[10.5px] text-slate-ink">{repo.language}</span>}
                </div>
                <div className="flex items-center gap-4 sm:col-span-2 sm:justify-end">
                  <button
                    onClick={() => removeRepo(repo.id)}
                    className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink hover:text-vermilion"
                  >
                    Remove
                  </button>
                  <Link href={`/workspace/repo/${repo.id}`} className={buttonVariants({ size: "sm" })}>
                    Open
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default WorkspaceBody;
