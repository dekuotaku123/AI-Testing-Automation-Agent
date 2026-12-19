/**
 * Minimal GitHub REST client used by the testing agent.
 * Uses the user's OAuth token (scope: repo).
 */

const API = "https://api.github.com";

export class GitHubError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function gh<T>(token: string, path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new GitHubError(`GitHub ${init.method ?? "GET"} ${path} failed (${res.status}): ${text.slice(0, 300)}`, res.status);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export type TreeEntry = { path: string; type: "blob" | "tree" | "commit"; size?: number; sha: string };

export async function getRepo(token: string, fullName: string) {
  return gh<{ default_branch: string; language: string | null; description: string | null }>(
    token,
    `/repos/${fullName}`,
  );
}

export async function getBranchSha(token: string, fullName: string, branch: string) {
  const ref = await gh<{ object: { sha: string } }>(
    token,
    `/repos/${fullName}/git/ref/heads/${encodeURIComponent(branch)}`,
  );
  return ref.object.sha;
}

export async function getTree(token: string, fullName: string, sha: string) {
  const tree = await gh<{ tree: TreeEntry[]; truncated: boolean }>(
    token,
    `/repos/${fullName}/git/trees/${sha}?recursive=1`,
  );
  return tree;
}

export async function getFileContent(token: string, fullName: string, path: string, ref: string) {
  const file = await gh<{ content?: string; encoding?: string; size: number }>(
    token,
    `/repos/${fullName}/contents/${path.split("/").map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(ref)}`,
  );
  if (!file.content || file.encoding !== "base64") return null;
  return Buffer.from(file.content, "base64").toString("utf8");
}

/**
 * Commits a set of files on top of `baseSha` in a new branch and returns
 * the branch name. Uses the Git Data API so all files land in one commit.
 */
export async function commitFilesToNewBranch(opts: {
  token: string;
  fullName: string;
  baseSha: string;
  branch: string;
  message: string;
  files: { path: string; content: string }[];
}) {
  const { token, fullName, baseSha, branch, message, files } = opts;

  const baseCommit = await gh<{ tree: { sha: string } }>(token, `/repos/${fullName}/git/commits/${baseSha}`);

  const tree = await gh<{ sha: string }>(token, `/repos/${fullName}/git/trees`, {
    method: "POST",
    body: JSON.stringify({
      base_tree: baseCommit.tree.sha,
      tree: files.map((f) => ({ path: f.path, mode: "100644", type: "blob", content: f.content })),
    }),
  });

  const commit = await gh<{ sha: string }>(token, `/repos/${fullName}/git/commits`, {
    method: "POST",
    body: JSON.stringify({ message, tree: tree.sha, parents: [baseSha] }),
  });

  await gh(token, `/repos/${fullName}/git/refs`, {
    method: "POST",
    body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: commit.sha }),
  });

  return commit.sha;
}

export async function openPullRequest(opts: {
  token: string;
  fullName: string;
  head: string;
  base: string;
  title: string;
  body: string;
}) {
  const pr = await gh<{ html_url: string; number: number }>(opts.token, `/repos/${opts.fullName}/pulls`, {
    method: "POST",
    body: JSON.stringify({ title: opts.title, head: opts.head, base: opts.base, body: opts.body }),
  });
  return pr;
}
