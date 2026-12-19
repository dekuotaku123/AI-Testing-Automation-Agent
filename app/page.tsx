import Link from "next/link";
import LogoMark from "@/components/custom/LogoMark";
import HeroVisual from "@/components/landing/HeroVisual";

const STACK = ["Next.js", "Qwen 3.5", "Ollama", "Claude", "Inngest", "Neon", "Clerk", "Stripe", "GitHub"];

const STATS = [
  { value: "4", label: "Agent stages", text: "Analyze, write, self-review and open a pull request." },
  { value: "1", label: "Commit per run", text: "Every generated test lands on its own branch, in a single commit." },
  { value: "0", label: "Files overwritten", text: "Existing files are never touched. Name clashes get a new name." },
];

const FEATURES = [
  {
    title: "Reads your codebase",
    text: "Scans the repo, reads your manifests and existing tests, and picks the files where tests add the most value.",
  },
  {
    title: "Writes real unit tests",
    text: "Uses the framework you already have (Jest, Vitest, pytest, go test and more): happy paths, edge cases and errors.",
  },
  {
    title: "Checks its own work",
    text: "A second pass compares every test with its source, fixes bad imports and wrong assertions, and scores the suite.",
  },
  {
    title: "Ships as a pull request",
    text: "Tests arrive on a fresh branch with a descriptive PR, so CI runs them and your team reviews them like any change.",
  },
  {
    title: "Runs on a free local model",
    text: "Point it at Qwen 3.5 in Ollama and pay nothing per run, or switch to any hosted model with one setting.",
  },
  {
    title: "Durable background runs",
    text: "Each stage is a resumable step. Crashes resume where they stopped, and failed runs refund their credits.",
  },
];

const STEPS = [
  { title: "Connect GitHub", text: "Sign in and authorize access to your repositories." },
  { title: "Pick a repository", text: "Add any repo you own or collaborate on to your workspace." },
  { title: "Run the agent", text: "Watch it plan, write and review, then open the PR." },
];

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="overflow-x-hidden">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark />
            <span className="text-lg font-extrabold tracking-tight">AI Testing Agent</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
            <Link href="/pricing" className="hover:text-foreground">Pricing</Link>
            <a href="https://github.com/dekuotaku123/AI-Testing-Automation-Agent" className="hover:text-foreground">GitHub</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/sign-in" className="hidden rounded-full px-4 py-2 text-sm text-muted-foreground hover:text-foreground sm:inline">
              Sign in
            </Link>
            <Link href="/workspace" className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-brand-soft">
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-brand/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 pb-24 pt-16 sm:pt-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_10px_#c8f53c]" />
            AI agent for automated unit tests
          </span>

          <h1 className="mt-6 max-w-4xl text-5xl font-black uppercase leading-[0.95] tracking-tight sm:text-7xl lg:text-[5.5rem]">
            Ship code in a <span className="text-brand">tested</span> line.
          </h1>

          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Connect a GitHub repository. An AI agent reads your code, writes unit tests in your framework, reviews its own
            work and opens a pull request.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link
              href="/workspace"
              className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-semibold text-primary-foreground hover:bg-brand-soft"
            >
              Start testing free <Arrow />
            </Link>
            <a href="#how" className="text-sm font-medium text-foreground underline-offset-4 hover:underline">
              See how it works
            </a>
          </div>

          <div className="mt-16 sm:mt-20">
            <HeroVisual />
          </div>
        </div>

        {/* Stack strip */}
        <div className="border-y border-border bg-card/60">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 py-6 text-sm font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            {STACK.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Lime statement band */}
      <section className="bg-brand text-primary-foreground">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:py-28">
          <p className="text-xs font-bold uppercase tracking-[0.2em]">Why teams use it</p>
          <h2 className="mt-4 max-w-4xl text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-6xl">
            Your test suite writes itself.
          </h2>
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {STATS.map((s) => (
              <div key={s.label} className="rounded-3xl border-2 border-primary-foreground/90 p-6">
                <p className="text-6xl font-black tracking-tight">{s.value}</p>
                <p className="mt-2 text-sm font-bold uppercase tracking-wider">{s.label}</p>
                <p className="mt-2 text-sm text-primary-foreground/75">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">Features</p>
        <h2 className="mt-3 max-w-3xl text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">
          A test engineer that <span className="text-brand">never</span> gets tired.
        </h2>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <div key={f.title} className="group rounded-3xl border border-border bg-card p-7 transition-colors hover:border-brand/50">
              <span className="font-mono text-sm text-brand">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-6 text-xl font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 border-t border-border">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand">How it works</p>
            <h2 className="mt-3 text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl">
              Three steps.
              <br />
              <span className="text-muted-foreground">Zero boilerplate.</span>
            </h2>
          </div>
          <ol className="space-y-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex items-start gap-5 rounded-3xl border border-border bg-card p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-black text-primary-foreground">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg font-bold">{s.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 pb-24">
        <div className="relative overflow-hidden rounded-[2rem] border border-brand/30 bg-card px-8 py-16 text-center">
          <div className="pointer-events-none absolute -bottom-32 left-1/2 h-64 w-[700px] -translate-x-1/2 rounded-full bg-brand/20 blur-3xl" />
          <h2 className="relative text-4xl font-black uppercase tracking-tight sm:text-5xl">
            Start with <span className="text-brand">1,000</span> free credits.
          </h2>
          <p className="relative mx-auto mt-4 max-w-lg text-muted-foreground">
            Enough for 10 agent runs. No card required.
          </p>
          <Link
            href="/workspace"
            className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3 font-semibold text-primary-foreground hover:bg-brand-soft"
          >
            Open your workspace <Arrow />
          </Link>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row">
          <div className="flex items-center gap-2">
            <LogoMark size={24} />
            <span className="font-bold text-foreground">AI Testing Agent</span>
          </div>
          <p>
            © {new Date().getFullYear()} AI Testing Agent ·{" "}
            <a href="https://github.com/dekuotaku123/AI-Testing-Automation-Agent" className="underline underline-offset-4 hover:text-foreground">
              Source on GitHub
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
