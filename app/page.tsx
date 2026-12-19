import Link from "next/link";
import LogoMark from "@/components/custom/LogoMark";
import HeroProduct from "@/components/landing/HeroProduct";
import SiteNav from "@/components/landing/SiteNav";

const STACK = ["Jest", "Vitest", "pytest", "go test", "JUnit", "RSpec", "Qwen 3.5", "Ollama", "Claude", "GitHub"];

const NUMBERS = [
  { value: "4", unit: "stages", text: "Analyze, write, review, ship" },
  { value: "1", unit: "commit", text: "Per run, on its own branch" },
  { value: "0", unit: "overwrites", text: "Existing files stay untouched" },
  { value: "$0", unit: "per run", text: "With a local Qwen 3.5 model" },
];

const PIPELINE = [
  { t: "00:00", title: "Analyze", text: "Reads the tree, manifests and existing tests to learn your stack." },
  { t: "00:15", title: "Plan", text: "Picks the files where a test catches the most real bugs." },
  { t: "01:40", title: "Write", text: "Generates test files in your framework, one batch at a time." },
  { t: "03:10", title: "Review & ship", text: "Checks each test against its source, fixes it, opens the PR." },
];

function ArrowRight() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
      <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-brand">
      <span className="h-px w-6 bg-brand/60" />
      {children}
    </p>
  );
}

export default function Home() {
  return (
    <div className="relative overflow-x-hidden">
      <SiteNav />

      {/* ------------------------------------------------ hero */}
      <section className="relative -mt-16 pt-16">
        <div className="hero-light pointer-events-none absolute inset-0 -z-10" />
        <div className="noise pointer-events-none absolute inset-0 -z-10" />
        <div className="dot-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px]" />

        <div className="mx-auto max-w-[1200px] px-5 pb-20 pt-16 text-center sm:px-8 sm:pt-24">
          <a
            href="#how"
            className="rise inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] py-1 pl-1 pr-3 text-[12.5px] text-foreground/70 transition-colors hover:border-white/20"
          >
            <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">New</span>
            Runs free on Qwen 3.5 with Ollama
            <ArrowRight />
          </a>

          <h1
            className="rise mx-auto mt-7 max-w-[900px] font-display text-[44px] font-semibold leading-[1] tracking-[-0.04em] sm:text-[72px] lg:text-[88px]"
            style={{ ["--i" as string]: 1, fontStretch: "112%" }}
          >
            Every commit,
            <br />
            <span className="text-lime-grad">covered.</span>
          </h1>

          <p className="rise mx-auto mt-6 max-w-[560px] text-[16.5px] leading-relaxed text-foreground/65" style={{ ["--i" as string]: 2 }}>
            Point the agent at a GitHub repo. It learns your stack, writes unit tests in your framework, checks its own
            work and hands you a pull request.
          </p>

          <div className="rise mt-9 flex flex-wrap items-center justify-center gap-3" style={{ ["--i" as string]: 3 }}>
            <Link
              href="/workspace"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-6 text-[14.5px] font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_10px_30px_-10px_rgb(214_245_122/0.6)] transition-colors hover:bg-brand-soft"
            >
              Start testing free <ArrowRight />
            </Link>
            <a
              href="#how"
              className="inline-flex h-11 items-center rounded-xl border border-white/12 bg-white/[0.03] px-6 text-[14.5px] text-foreground/85 transition-colors hover:border-white/25"
            >
              See a run
            </a>
          </div>

          <div className="rise mt-16 sm:mt-20" style={{ ["--i" as string]: 4 }}>
            <HeroProduct />
          </div>
        </div>

        {/* frameworks strip */}
        <div className="border-y border-line py-5 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
          <div className="marquee flex w-max gap-14 pr-14 font-display text-[15px] font-medium tracking-tight text-foreground/40">
            {[...STACK, ...STACK].map((s, i) => (
              <span key={i}>{s}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ lime band */}
      <section className="bg-brand text-primary-foreground">
        <div className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-24">
          <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
            <h2 className="font-display text-[40px] font-semibold leading-[0.98] tracking-[-0.04em] sm:text-[64px]" style={{ fontStretch: "112%" }}>
              Ship faster.
              <br />
              Break less.
            </h2>
            <p className="max-w-[420px] text-[16px] leading-relaxed text-primary-foreground/70 lg:justify-self-end">
              Untested code is where regressions hide. The agent fills the gaps you never get around to, and every test
              lands as a reviewable pull request.
            </p>
          </div>
          <dl className="mt-14 grid grid-cols-2 border-t border-primary-foreground/20 lg:grid-cols-4">
            {NUMBERS.map((n, i) => (
              <div
                key={n.unit}
                className={`pt-7 pb-2 pr-6 ${i > 0 ? "lg:border-l lg:border-primary-foreground/20 lg:pl-7" : ""} ${
                  i % 2 === 1 ? "border-l border-primary-foreground/20 pl-6 lg:pl-7" : ""
                }`}
              >
                <dt className="font-display text-[56px] font-semibold leading-none tracking-[-0.04em]">{n.value}</dt>
                <dd className="mt-3 text-[13px] font-semibold uppercase tracking-[0.08em]">{n.unit}</dd>
                <dd className="mt-1 text-[13.5px] text-primary-foreground/65">{n.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------ features (bento) */}
      <section id="features" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-24 sm:px-8 sm:py-32">
        <Eyebrow>Features</Eyebrow>
        <h2 className="mt-4 max-w-[640px] font-display text-[36px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[52px]">
          The QA engineer that <span className="text-foreground/40">never skips a file.</span>
        </h2>

        <div className="mt-14 grid gap-4 md:grid-cols-6">
          {/* big: reads codebase */}
          <div className="group relative overflow-hidden rounded-2xl border border-line bg-card p-7 md:col-span-4">
            <h3 className="font-display text-[22px] font-semibold tracking-tight">Understands your codebase</h3>
            <p className="mt-2 max-w-[420px] text-[14.5px] leading-relaxed text-foreground/60">
              Skips vendored and generated code, reads your manifests and existing tests, and ranks files by how much a
              test is worth.
            </p>
            <div className="mt-7 grid gap-2 font-mono text-[12px] sm:grid-cols-2">
              {[
                ["src/pricing.ts", "picked", true],
                ["src/cart.ts", "picked", true],
                ["src/auth/session.ts", "picked", true],
                ["src/types.d.ts", "skipped · types", false],
                ["dist/bundle.js", "skipped · build", false],
                ["src/config.ts", "skipped · config", false],
              ].map(([f, why, on]) => (
                <div
                  key={f as string}
                  className={`flex items-center gap-3 rounded-lg border px-3 py-2 ${
                    on ? "border-brand/20 bg-brand/[0.05] text-foreground/85" : "border-white/[0.05] text-foreground/35"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${on ? "bg-brand" : "bg-white/20"}`} />
                  <span className={on ? "" : "line-through decoration-white/25"}>{f}</span>
                  <span className="ml-auto whitespace-nowrap text-[10.5px]">{why}</span>
                </div>
              ))}
            </div>
          </div>

          {/* frameworks */}
          <div className="rounded-2xl border border-line bg-card p-7 md:col-span-2">
            <h3 className="font-display text-[22px] font-semibold tracking-tight">Speaks your framework</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/60">Uses what the repo already has, and follows your existing test style.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Vitest", "Jest", "pytest", "go test", "JUnit", "RSpec", "xUnit"].map((f) => (
                <span key={f} className="rounded-md border border-white/10 px-2.5 py-1 font-mono text-[11.5px] text-foreground/70">
                  {f}
                </span>
              ))}
            </div>
          </div>

          {/* review diff */}
          <div className="rounded-2xl border border-line bg-card p-7 md:col-span-3">
            <h3 className="font-display text-[22px] font-semibold tracking-tight">Reviews its own work</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/60">
              A second pass catches wrong imports and assertions that would fail, then fixes them before you see the PR.
            </p>
            <div className="mt-6 overflow-x-auto rounded-lg border border-white/[0.06] font-mono text-[12px] leading-[1.9] [&>div]:whitespace-nowrap">
              <div className="bg-[#ff8a76]/[0.08] px-3 text-[#ffb3a6]">- import {"{ discount }"} from &quot;./price&quot;;</div>
              <div className="bg-brand/[0.08] px-3 text-brand">+ import {"{ applyDiscount }"} from &quot;./pricing&quot;;</div>
              <div className="bg-[#ff8a76]/[0.08] px-3 text-[#ffb3a6]">- expect(applyDiscount(120)).toBe(110);</div>
              <div className="bg-brand/[0.08] px-3 text-brand">+ expect(applyDiscount(120)).toBe(108);</div>
            </div>
          </div>

          {/* PR */}
          <div className="rounded-2xl border border-line bg-card p-7 md:col-span-3">
            <h3 className="font-display text-[22px] font-semibold tracking-tight">Ships as a pull request</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/60">
              One branch, one commit, a clear description. Your CI runs the tests and your team reviews them.
            </p>
            <div className="mt-6 rounded-lg border border-white/[0.06] p-4">
              <div className="flex items-center gap-2 text-[13px]">
                <span className="rounded-full bg-brand/15 px-2 py-0.5 font-mono text-[10.5px] text-brand">Open</span>
                <span className="font-medium">Add AI-generated vitest tests</span>
              </div>
              <p className="mt-2 font-mono text-[11.5px] text-foreground/45">ai-tests/run-12 → main · 4 files · +212 lines</p>
              <div className="mt-3 flex gap-1.5">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <span key={i} className="h-1.5 flex-1 rounded-full bg-brand/70" />
                ))}
              </div>
            </div>
          </div>

          {/* small row */}
          {[
            ["Free with local models", "Qwen 3.5 on Ollama means no API bill. Switch to a hosted model with one setting."],
            ["Resumable runs", "Every stage is a durable step. A crash resumes where it stopped."],
            ["Never destructive", "Existing files are never overwritten, and failed runs refund their credits."],
          ].map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-line bg-card p-7 md:col-span-2">
              <h3 className="font-display text-[18px] font-semibold tracking-tight">{t}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-foreground/60">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------ how it works */}
      <section id="how" className="relative scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-[1200px] px-5 py-24 sm:px-8 sm:py-32">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-4 max-w-[640px] font-display text-[36px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[52px]">
            One click. <span className="text-foreground/40">About three minutes a file.</span>
          </h2>

          <ol className="relative mt-16 grid gap-10 md:grid-cols-4 md:gap-6">
            <span className="absolute left-[7px] top-2 h-[calc(100%-1rem)] w-px bg-gradient-to-b from-brand/60 via-brand/20 to-transparent md:left-0 md:top-[7px] md:h-px md:w-full md:bg-gradient-to-r" />
            {PIPELINE.map((p, i) => (
              <li key={p.title} className="relative pl-8 md:pl-0 md:pt-10">
                <span
                  className={`absolute left-0 top-1 grid h-[15px] w-[15px] place-items-center rounded-full border md:top-0 ${
                    i === PIPELINE.length - 1 ? "border-brand bg-brand" : "border-brand/60 bg-background"
                  }`}
                />
                <p className="font-mono text-[11px] text-foreground/40">{p.t}</p>
                <h3 className="mt-2 font-display text-[22px] font-semibold tracking-tight">{p.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-foreground/60">{p.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-12 font-mono text-[11.5px] text-foreground/35">Timings from a 4-file run with qwen3.5:4b on a laptop GPU.</p>
        </div>
      </section>

      {/* ------------------------------------------------ CTA */}
      <section className="mx-auto max-w-[1200px] px-5 pb-24 sm:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-line bg-card px-8 py-16 sm:px-16 sm:py-20">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand/20 blur-[90px]" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.5fr_1fr]">
            <div>
              <h2 className="font-display text-[34px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[48px]">
                Start with <span className="text-lime-grad">1,000 free credits.</span>
              </h2>
              <p className="mt-4 max-w-[460px] text-[15.5px] text-foreground/60">Enough for ten agent runs. No card, no setup beyond GitHub.</p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link
                href="/workspace"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-6 text-[14.5px] font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] transition-colors hover:bg-brand-soft"
              >
                Open your workspace <ArrowRight />
              </Link>
              <Link href="/pricing" className="inline-flex h-11 items-center rounded-xl border border-white/12 px-6 text-[14.5px] text-foreground/85 hover:border-white/25">
                Pricing
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-5 py-8 text-[13px] text-foreground/45 sm:flex-row sm:px-8">
          <div className="flex items-center gap-2.5">
            <LogoMark size={20} />
            <span className="font-display font-semibold text-foreground/80">AI Testing Agent</span>
          </div>
          <a href="https://github.com/dekuotaku123/AI-Testing-Automation-Agent" className="hover:text-foreground">
            Source on GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
