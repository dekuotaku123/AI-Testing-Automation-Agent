"use client";

import { UserDetailContext } from "@/context/UserDetailContext";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useContext, useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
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
    const result = await axios.get("/api/user-repo");
    setRepos(result.data);
  }, []);

  useEffect(() => {
    if (userDetail) loadRepos();
  }, [userDetail, loadRepos]);

  useEffect(() => {
    // The Stripe webhook may land a moment after the redirect.
    if (purchased) {
      const t = setTimeout(() => refreshUser?.(), 2000);
      return () => clearTimeout(t);
    }
  }, [purchased, refreshUser]);

  const removeRepo = async (id: number) => {
    if (!confirm("Remove this repository and its run history from the workspace?")) return;
    await axios.delete(`/api/user-repo?id=${id}`);
    loadRepos();
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-4xl font-medium">Workspace</h2>
        <h2 className="rounded-lg bg-blue-100 px-2 text-blue-800">Remaining credits: {userDetail?.credits ?? "…"}</h2>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{ERRORS[error] ?? "Something went wrong."}</p>
      )}
      {purchased && (
        <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          Payment received. Your credits will appear in a moment.
        </p>
      )}

      <Card className="mt-5 flex flex-row items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <Image src={"/github.png"} alt="GitHub Logo" width={40} height={40} className="rounded-lg" />
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-gray-900">
              {connected ? "GitHub connected" : "Connect GitHub"}
            </h2>
            <p className="text-sm text-gray-500">
              {connected
                ? "Add a repository, then let the agent write tests for it."
                : "Grant access so the agent can read your code and open pull requests."}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {connected ? (
            <>
              <a href="/api/github" className="self-center text-xs text-gray-500 underline">
                Reconnect
              </a>
              <RepoDialog onAdded={loadRepos} />
            </>
          ) : (
            <Button onClick={() => (window.location.href = "/api/github")} disabled={!userDetail}>
              Set up
            </Button>
          )}
        </div>
      </Card>

      <div className="mt-10">
        {repos === null ? (
          <p className="text-sm text-gray-500">Loading repositories…</p>
        ) : repos.length === 0 ? (
          <Card className="rounded-xl border border-gray-200 bg-white">
            <EmptyWorkspace connected={connected} />
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {repos.map((repo) => (
              <Card key={repo.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/workspace/repo/${repo.id}`} className="font-semibold hover:text-blue-600">
                    {repo.fullName}
                  </Link>
                  {repo.language && <span className="text-xs text-gray-500">{repo.language}</span>}
                </div>
                <p className="line-clamp-2 min-h-10 text-sm text-gray-500">{repo.description || "No description"}</p>
                <div className="mt-2 flex items-center justify-between">
                  {repo.latestRun ? (
                    <StatusBadge status={repo.latestRun.status} />
                  ) : (
                    <span className="text-xs text-gray-400">No runs yet</span>
                  )}
                  <div className="flex items-center gap-3">
                    <button onClick={() => removeRepo(repo.id)} className="text-xs text-gray-400 hover:text-red-600">
                      Remove
                    </button>
                    <Link href={`/workspace/repo/${repo.id}`}>
                      <Button size="sm">Open</Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default WorkspaceBody;
