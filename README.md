# AI Testing Automation Agent

An AI agent that connects to your GitHub repositories, figures out what is worth testing, writes unit tests in your project's own test framework, reviews and fixes its own output, and opens a pull request with the results.

**Live site: [ai-testing-agent-iota.vercel.app](https://ai-testing-agent-iota.vercel.app)** (free while in beta)

## How the agent works

Each run is a durable [Inngest](https://www.inngest.com) workflow (`lib/inngest/functions.ts`). Every stage is its own step, so a timeout or crash resumes where it stopped instead of starting over.

1. **Analyze and plan.** The agent fetches the repository tree from GitHub, filters out vendored, generated and oversized files (`lib/agent/repo-scan.ts`), and reads manifests such as `package.json`, `pyproject.toml` and `go.mod`. The LLM then picks the test framework (preferring the one already in use) and the most valuable files to test.
2. **Generate.** Target files are sent to the LLM in small batches. Each batch produces complete test files, following the conventions of an existing test in the repo when there is one.
3. **Self-review.** A second pass checks every test against its source for wrong imports, made-up functions, failing assertions and missing mocks, then fixes what it finds and scores the suite from 0 to 100.
4. **Pull request (optional).** The tests are committed to a new `ai-tests/run-<id>` branch in a single commit. A PR is opened with the plan, a file list, the run command and the review notes, so your CI runs the tests.

The agent never overwrites existing files. If a generated path already exists, the new file gets a `.ai` suffix instead.

Every account gets 1,000 free credits (10 runs); there are no payments. Credits are reserved when a run starts and refunded automatically if it fails.

## Tech stack

| Area | Tool |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui |
| Auth | Clerk |
| Database | Neon Postgres + Drizzle ORM |
| AI | Pluggable: Gemini 3.5 Flash-Lite (default), any OpenAI-compatible API, Qwen 3.5 via Ollama (free, local), or Claude |
| Background jobs | Inngest |
| Source control | GitHub OAuth + REST API |

## Project structure

```
app/
  page.tsx                      Landing page
  workspace/                    Workspace, repo detail, run detail pages
  api/
    github/                     OAuth start, callback, repo listing
    user-repo/                  Add / list / remove workspace repositories
    test-runs/                  Start runs, list runs, run details
    inngest/                    Inngest function endpoint
lib/
  agent/prompts.ts              Plan / generate / review prompts and schemas
  agent/llm.ts                  Picks the LLM provider and per-provider limits
  agent/providers/              ollama, openai-compatible, anthropic
  agent/github.ts               GitHub REST client (tree, contents, commits, PRs)
  agent/repo-scan.ts            Source/test/manifest detection
  inngest/functions.ts          The agent workflow
  credits.ts                    Run cost and the free credit allowance
db/schema.ts                    users, repos, test_runs, app_settings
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
- **LLM:** see [Choosing an LLM](#choosing-an-llm). The default is Gemini; Ollama runs free on your own machine.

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

## Choosing an LLM

Set `LLM_PROVIDER` in `.env.local`.

### Gemini (default)

Get a key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey), then:

```env
LLM_PROVIDER=openai-compatible
OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
OPENAI_API_KEY=...
OPENAI_MODEL=gemini-3.5-flash-lite
```

A run takes about two minutes. Model requests only go out while the switch on the `/admin` page is on; admins are the emails listed in `ADMIN_EMAILS`.

### Free and local: Qwen 3.5 with Ollama

```bash
# install Ollama from https://ollama.com, then:
ollama pull qwen3.5:4b
```

```env
LLM_PROVIDER=ollama
OLLAMA_MODEL=qwen3.5:4b
OLLAMA_NUM_CTX=16384
```

`qwen3.5:4b` fits on a 6 GB GPU. If you have more VRAM, a larger Qwen 3.5 model writes noticeably better tests: run `ollama pull` for it and set `OLLAMA_MODEL`. Local models get smaller jobs automatically (4 files per run, one file per call, files under 16 KB). Tune this with the `AGENT_*` variables.

On an RTX 4050 laptop, a run takes about 2 minutes per file. Ollama must be reachable from wherever the app runs, so this setup is for running the app on your own machine. A Vercel deployment cannot reach your laptop.

### Other OpenAI-compatible APIs

```env
LLM_PROVIDER=openai-compatible
OPENAI_BASE_URL=https://openrouter.ai/api/v1   # or your provider's endpoint
OPENAI_API_KEY=...
OPENAI_MODEL=...                               # the provider's model id
```

### Claude

```env
LLM_PROVIDER=anthropic
ANTHROPIC_API_KEY=...
```

## Deploying

Deploy to Vercel or any Node host, set the same environment variables, and register `https://<your-domain>/api/inngest` in Inngest Cloud (with `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY`). Update the GitHub OAuth callback URL to your domain.

## License

MIT
