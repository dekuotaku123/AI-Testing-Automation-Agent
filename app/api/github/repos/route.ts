import { NextResponse } from "next/server";
import { getCurrentDbUser } from "@/lib/auth-user";

const MAX_PAGES = 10;

/** Lists the GitHub repositories the connected account can access. */
export async function GET() {
  const user = await getCurrentDbUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (!user.githubToken) return NextResponse.json({ error: "GitHub not connected" }, { status: 401 });

  const allRepos: any[] = [];
  try {
    for (let page = 1; page <= MAX_PAGES; page++) {
      const response = await fetch(
        `https://api.github.com/user/repos?per_page=100&page=${page}&sort=updated`,
        { headers: { Authorization: `Bearer ${user.githubToken}`, Accept: "application/vnd.github+json" } },
      );
      if (!response.ok) {
        const details = await response.json().catch(() => ({}));
        return NextResponse.json({ error: "GitHub API error", details }, { status: response.status });
      }
      const repos = await response.json();
      if (!Array.isArray(repos) || repos.length === 0) break;
      allRepos.push(...repos);
      if (repos.length < 100) break;
    }

    return NextResponse.json(
      allRepos.map((repo) => ({
        id: repo.id,
        name: repo.name,
        full_name: repo.full_name,
        private_: repo.private,
        html_url: repo.html_url,
        description: repo.description,
        updated_at: repo.updated_at,
        language: repo.language,
        default_branch: repo.default_branch,
        owner: repo.owner.login,
      })),
    );
  } catch {
    return NextResponse.json({ error: "Internal server error fetching repositories" }, { status: 500 });
  }
}
