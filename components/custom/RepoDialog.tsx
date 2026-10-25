import React, { useContext, useEffect, useMemo, useState } from "react";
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
import { UserDetailContext } from "@/context/UserDetailContext";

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

function RepoDialog({
  setRefreshPage,
}: {
  setRefreshPage: (value: boolean) => void;
}) {
  useEffect(() => {
    GetRepoList();
  }, []);

  const [repos, setRepos] = useState<Repo[]>([]);
  const [selectedRepo, setselectedRepo] = useState<Repo | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { userDetail } = useContext(UserDetailContext);
  const [isOpen, setIsOpen] = useState(false);

  const GetRepoList = async () => {
    try {
      const result = await axios.get("/api/github/repos");
      console.log("result.data", result.data);
      setRepos(result.data);
    } catch (error) {
      console.error(
        "Failed to fetch repositories. Please reconnect GitHub.",
        error,
      );
    }
  };

  const filterRepoList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return repos;
    return repos.filter((repo) => repo.name.toLowerCase().includes(q));
  }, [repos, searchTerm]);

  const SaveRepoToDB = async () => {
    if (!selectedRepo) {
      console.error("No repository selected.");
      return;
    }
    const result = await axios.post("/api/user-repo", {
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
      userId: userDetail?.id, // Assuming userDetail is available in context
    });
    console.log("Repository saved to DB:", result.data);
    setIsOpen(false); // Close the dialog after saving
    setRefreshPage(true); // Trigger a refresh of the page or component to reflect the new repository
  };

  return (
    <div>
      <Dialog open={isOpen} onOpenChange={(open) => setIsOpen(open)}>
        {/* The text is placed directly inside the trigger to prevent invalid nesting */}
        <DialogTrigger className={buttonVariants({ variant: "default" })}>
          Add Repository
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Repository</DialogTitle>
            <DialogDescription>
              Please enter the repository details below. This will allow you to
              connect and manage your repository within the application.
            </DialogDescription>
          </DialogHeader>
          <div>
            <Input
              placeholder="Search repositories..."
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            <ul className="list-disc pl-5 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-2 mt-3">
              {filterRepoList.map((repo) => (
                <li
                  className={`py-2 border-b border-gray-200 hover:bg-gray-100 cursor-pointer ${selectedRepo?.id === repo.id ? "bg-gray-200" : ""}`}
                  onClick={() => setselectedRepo(repo)}
                  key={repo.id}
                >
                  <strong>{repo.full_name}</strong> -{" "}
                  {repo.description || "No description"}
                </li>
              ))}
            </ul>
          </div>
          <DialogFooter className="flex justify-end gap-2">
            {/* Apply button styles directly to DialogClose to prevent nested buttons */}
            <DialogClose className={buttonVariants({ variant: "outline" })}>
              Cancel
            </DialogClose>
            {/* Corrected onClick function call */}
            <Button onClick={SaveRepoToDB}>Add Repository</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default RepoDialog;