# AI Testing Automation Agent

An AI agent that connects to your GitHub repositories, figures out what is worth testing, writes unit tests in your project's own test framework, reviews and fixes its own output, and opens a pull request with the results.

## How the agent works

Each run is a durable [Inngest](https://www.inngest.com) workflow (`lib/inngest/functions.ts`). Every stage is its own step, so a timeout or crash resumes where it stopped instead of starting over.

1. **Analyze and plan.** The agent fetches the repository tree from GitHub, filters out vendored, generated and oversized files (`lib/agent/repo-scan.ts`), and reads manifests such as `package.json`, `pyproject.toml` and `go.mod`. Claude then picks the test framework (preferring the one already in use) and the most valuable files to test.
2. **Generate.** Target files are sent to Claude in small batches. Each batch produces complete test files, following the conventions of an existing test in the repo when there is one.
3. **Self-review.** A second pass checks every test against its source for wrong imports, made-up functions, failing assertions and missing mocks, then fixes what it finds and scores the suite from 0 to 100.
4. **Pull request (optional).** The tests are committed to a new `ai-tests/run-<id>` branch in a single commit. A PR is opened with the plan, a file list, the run command and the review notes, so your CI runs the tests.

The agent never overwrites existing files. If a generated path already exists, the new file gets a `.ai` suffix instead.

Credits are reserved when a run starts and refunded automatically if it fails.

## Tech stack

| Area | Tool |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui |
| Auth | Clerk |
| Database | Neon Postgres + Drizzle ORM |
| AI | Claude via `@anthropic-ai/sdk` (structured outputs) |
| Background jobs | Inngest |
| Payments | Stripe Checkout (credit packs) |
| Source control | GitHub OAuth + REST API |

## Project structure

```
app/
  page.tsx                      Landing page
  workspace/                    Workspace, repo detail, run detail pages
  pricing/                      Credit packs
  api/
    github/                     OAuth start, callback, repo listing
    user-repo/                  Add / list / remove workspace repositories
    test-runs/                  Start runs, list runs, run details
    inngest/                    Inngest function endpoint
    checkout/stripe/            Create Checkout session
    webhooks/stripe/            Credit fulfilment (idempotent)
lib/
  agent/claude.ts               Plan / generate / review calls to Claude
  agent/github.ts               GitHub REST client (tree, contents, commits, PRs)
  agent/repo-scan.ts            Source/test/manifest detection
  inngest/functions.ts          The agent workflow
  credits.ts                    Run cost and credit packs
db/schema.ts                    users, repos, test_runs, payments
```

## Getting started

### 1. Install

```bash
npm install
cp .env.example .env.local
```

### 2. Configure services

Fill in `.env.local`:

- **Clerk:** create an application and copy its publishable and secret keys.
- **Neon:** create a database and copy the connection string into `DATABASE_URL`.
- **GitHub:** create an OAuth App with the callback URL `http://localhost:3000/api/github/callback`.
- **Anthropic:** create an API key at [console.anthropic.com](https://console.anthropic.com) and set `ANTHROPIC_API_KEY`.
- **Stripe:** copy your test secret key. For local webhooks, run `stripe listen --forward-to localhost:3000/api/webhooks/stripe` and use the signing secret it prints.

### 3. Create the database tables

```bash
npm run db:push
```

### 4. Run

Run each in its own terminal:

```bash
npm run dev           # Next.js on http://localhost:3000
npm run inngest:dev   # Inngest dev server on http://localhost:8288
```

Open the app, sign in, connect GitHub, add a repository and click **Run AI test agent**. You can follow each step live on the run page, and in the Inngest dashboard at `localhost:8288`.

## Deploying

Deploy to Vercel or any Node host, set the same environment variables, and register `https://<your-domain>/api/inngest` in Inngest Cloud (with `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY`). Update the GitHub OAuth callback URL and the Stripe webhook endpoint to your domain.

## License

MIT
