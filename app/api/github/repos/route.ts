import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("gh_token")?.value;

  if (!token) {
    return NextResponse.json(JSON.stringify({ error: "Token not found" }), {
      status: 401,
    });
  }

  const allRepos = [];
  let page = 1;

  try {
    while (true) {
      const response = await fetch(
        `https://api.github.com/user/repos?per_page=100&page=${page}&sort=updated`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/vnd.github+json",
          },
        },
      );

      // Catch invalid tokens or GitHub rate limits before parsing
      if (!response.ok) {
        const errorData = await response.json();
        return NextResponse.json(
          { error: "GitHub API error", details: errorData },
          { status: response.status },
        );
      }

      const repos = await response.json();

      // Ensure the response is an array before trying to spread it
      if (!Array.isArray(repos) || repos.length === 0) {
        break;
      }

      allRepos.push(...repos);
      page++;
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
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error fetching repositories" },
      { status: 500 },
    );
  }
}
