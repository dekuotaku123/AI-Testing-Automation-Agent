"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button, buttonVariants } from "../ui/button";
import axios from "axios";
import { Input } from "@/components/ui/input";

type Repo = {
  id: number;
  name: string;
  full_name: string;
  private_: boolean;
  html_url: string;
  description: string | null;
  updated_at: string;
  language: string | null;
  default_branch: string | null;
  owner: string;
};

function RepoDialog({ onAdded }: { onAdded: () => void }) {
  const [repos, setRepos] = useState<Repo[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<Repo | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || repos.length > 0) return;
    setLoading(true);
    axios
      .get("/api/github/repos")
      .then((r) => setRepos(r.data))
      .catch(() => setError("Could not load repositories. Try reconnecting GitHub."))
      .finally(() => setLoading(false));
  }, [isOpen, repos.length]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return repos;
    return repos.filter((repo) => repo.full_name.toLowerCase().includes(q));
  }, [repos, searchTerm]);

  const saveRepo = async () => {
    if (!selectedRepo) return;
    setSaving(true);
    setError(null);
    try {
      await axios.post("/api/user-repo", {
        repoId: selectedRepo.id,
        name: selectedRepo.name,
        fullName: selectedRepo.full_name,
        private_: selectedRepo.private_,
        htmlUrl: selectedRepo.html_url,
        description: selectedRepo.description,
        language: selectedRepo.language,
        defaultBranch: selectedRepo.default_branch,
        updatedAt: selectedRepo.updated_at,
        owner: selectedRepo.owner,
      });
      setIsOpen(false);
      setSelectedRepo(null);
      onAdded();
    } catch {
      setError("Could not save the repository.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className={buttonVariants({ variant: "default" })}>Add repository</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add repository</DialogTitle>
          <DialogDescription>Pick a repository for the AI agent to analyze and write tests for.</DialogDescription>
        </DialogHeader>
        <div>
          <Input placeholder="Search repositories..." onChange={(e) => setSearchTerm(e.target.value)} />
          <ul className="workbench-scroll mt-3 max-h-64 overflow-y-auto border border-rule-strong">
            {loading && <li className="p-3 text-sm text-muted-foreground">Loading repositories…</li>}
            {!loading && filtered.length === 0 && <li className="p-3 text-sm text-muted-foreground">No repositories found.</li>}
            {filtered.map((repo) => (
              <li
                key={repo.id}
                onClick={() => setSelectedRepo(repo)}
                className={`cursor-pointer border-b border-rule px-3 py-2 text-sm last:border-0 hover:bg-stone ${
                  selectedRepo?.id === repo.id ? "bg-stone shadow-[inset_2px_0_0_#E03E1A]" : ""
                }`}
              >
                <div className="flex items-center gap-2">
                  <strong className="min-w-0 truncate font-medium">{repo.full_name}</strong>
                  {repo.private_ && <span className="shrink-0 border border-rule px-1.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-slate-ink">private</span>}
                  {repo.language && <span className="ml-auto shrink-0 font-mono text-[10.5px] text-slate-ink">{repo.language}</span>}
                </div>
                <p className="truncate text-xs text-muted-foreground">{repo.description || "No description"}</p>
              </li>
            ))}
          </ul>
          {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
        </div>
        <DialogFooter className="flex justify-end gap-2">
          <DialogClose className={buttonVariants({ variant: "outline" })}>Cancel</DialogClose>
          <Button onClick={saveRepo} disabled={!selectedRepo || saving}>
            {saving ? "Adding…" : "Add repository"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default RepoDialog;
