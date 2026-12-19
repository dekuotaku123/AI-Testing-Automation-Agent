import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import SectionHead from "@/components/site/SectionHead";
import Reveal from "@/components/site/Reveal";
import HeroBlueprint from "@/components/landing/HeroBlueprint";
import Workbench from "@/components/landing/Workbench";
import Frameworks from "@/components/landing/Frameworks";
import { CREDIT_PACKS, CREDITS_PER_RUN, formatPrice } from "@/lib/credits";

const SPECS = [
  { v: "4", k: "Stages per run" },
  { v: "1", k: "Commit per run" },
  { v: "0", k: "Files overwritten" },
  { v: String(CREDITS_PER_RUN), k: "Credits per run" },
  { v: "~2", k: "Minutes per run" },
];

const CONNECTORS = [
  { name: "Vitest", kind: "Runner", scope: "TS · JS" },
  { name: "Jest", kind: "Runner", scope: "TS · JS" },
  { name: "pytest", kind: "Runner", scope: "Python" },
  { name: "go test", kind: "Runner", scope: "Go" },
  { name: "JUnit 5", kind: "Runner", scope: "Java" },
  { name: "RSpec", kind: "Runner", scope: "Ruby" },
  { name: "GitHub", kind: "Source", scope: "OAuth · repo" },
  { name: "Gemini", kind: "Model", scope: "Default · API" },
  { name: "Ollama", kind: "Model host", scope: "Self-host · free" },
  { name: "Claude", kind: "Model", scope: "Optional API" },
  { name: "Inngest", kind: "Orchestration", scope: "Durable steps" },
  { name: "Neon", kind: "Database", scope: "Postgres" },
];

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
      <path d="M2 8h11M9 4l4 4-4 4" strokeLinecap="square" />
    </svg>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-ink">{children}</p>;
}

export default function Home() {
  return (
    <div className="overflow-x-clip">
      <SiteHeader />

      {/* ------------------------------------------------------------ hero */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="grid gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-12 lg:gap-10 lg:pb-20">
          <div className="lg:col-span-7">
            <p className="flex items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-ink">
              <span className="h-px w-8 bg-vermilion" />
              Rev 1.0 — Autonomous test generation
            </p>

            <h1 className="mt-8 text-[clamp(3rem,8.2vw,7.4rem)] font-medium leading-[0.9] tracking-[-0.055em] text-ink">
              Code that
              <br />
              <span className="font-serif font-normal italic tracking-[-0.03em] text-vermilion">proves</span> itself.
            </h1>

            <p className="mt-8 max-w-[34rem] text-[17px] leading-[1.6] text-slate-ink">
              Connect a GitHub repository. The agent reads it, finds the code with no tests, writes them in your
              framework, reviews its own work, and opens a single pull request. Powered by Google&rsquo;s
              Gemini&nbsp;3.5 Flash-Lite, a full run takes about two minutes.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/workspace"
                className="group flex h-12 items-center gap-3 border border-ink bg-ink px-6 font-mono text-[11.5px] uppercase tracking-[0.12em] text-paper transition-colors hover:border-vermilion hover:bg-vermilion hover:text-cream"
              >
                Run the agent
                <span className="transition-transform group-hover:translate-x-0.5">
                  <Arrow />
                </span>
              </Link>
              <Link
                href="https://github.com/dekuotaku123/AI-Testing-Automation-Agent#readme"
                target="_blank"
                className="flex h-12 items-center border border-rule-strong px-6 font-mono text-[11.5px] uppercase tracking-[0.12em] text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                Read the docs
              </Link>
            </div>

            <ul className="mt-12 grid border-y border-rule sm:grid-cols-3">
              {["Never overwrites files", "Refunds failed runs", "Powered by Gemini"].map((t, i) => (
                <li
                  key={t}
                  className={`flex items-center gap-2.5 py-3 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink sm:px-4 ${
                    i > 0 ? "border-t border-rule sm:border-l sm:border-t-0" : "sm:pl-0"
                  }`}
                >
                  <span className="h-1.5 w-1.5 bg-forest" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 lg:pt-6">
            <HeroBlueprint />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- spec strip */}
      <section className="border-y border-rule-strong bg-stone">
        <dl className="mx-auto grid max-w-[1320px] grid-cols-2 px-4 sm:px-8 md:grid-cols-5">
          {SPECS.map((s, i) => (
            <div
              key={s.k}
              className={`py-6 md:px-5 ${i > 0 ? "md:border-l md:border-rule" : "md:pl-0"} ${
                i % 2 === 1 ? "border-l border-rule pl-4 md:pl-5" : ""
              } ${i >= 2 ? "border-t border-rule md:border-t-0" : ""} ${i === 4 ? "col-span-2 md:col-span-1" : ""}`}
            >
              <dd className="tabular text-[clamp(2rem,3.6vw,2.9rem)] font-medium leading-none tracking-[-0.04em] text-ink">
                {s.v}
              </dd>
              <dt className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-ink">{s.k}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------------------------------------------------- 01 workbench */}
      <section id="workbench" className="scroll-mt-14 bg-graphite text-cream">
        <div className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8 sm:py-24">
          <SectionHead
            invert
            index="01"
            label="Execution workbench"
            title={
              <>
                Every run, <span className="font-serif font-normal italic text-vermilion">on the record.</span>
              </>
            }
            note="Each stage is a durable step. You see what was scanned, what was written, how the review scored it, and the exact file that lands in the pull request."
          />
          <Reveal className="mt-12">
            <Workbench />
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------- 02 architecture */}
      <section id="architecture" className="scroll-mt-14">
        <div className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8 sm:py-24">
          <SectionHead
            index="02"
            label="Architecture"
            title={
              <>
                Four parts.{" "}
                <span className="font-serif font-normal italic text-slate-ink">Nothing hidden.</span>
              </>
            }
            note="A scanner that knows what to ignore, a workflow that survives crashes, a reviewer that grades its own output, and a model you can swap with one variable."
          />

          <div className="mt-12 grid border-l border-t border-rule-strong md:grid-cols-6">
            {/* scanner */}
            <Reveal className="border-b border-r border-rule-strong p-6 md:col-span-4 sm:p-8">
              <Label>A — Repo scanner</Label>
              <h3 className="mt-3 text-[24px] font-medium tracking-[-0.02em]">Reads the tree, skips the noise.</h3>
              <div className="mt-6 grid gap-px border border-rule bg-rule font-mono text-[11.5px] sm:grid-cols-2">
                <div className="bg-sheet p-4">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-forest">Kept</p>
                  <ul className="mt-2 space-y-1 text-ink">
                    <li>src/lib/price.ts</li>
                    <li>src/lib/slug.ts</li>
                    <li>app/billing.py</li>
                    <li>package.json</li>
                  </ul>
                </div>
                <div className="bg-sheet p-4">
                  <p className="text-[10px] uppercase tracking-[0.12em] text-vermilion">Skipped</p>
                  <ul className="mt-2 space-y-1 text-slate-ink">
                    <li>node_modules/ · dist/ · .next/</li>
                    <li>vendor/ · venv/ · coverage/</li>
                    <li>files over 60 KB</li>
                    <li>non-source extensions</li>
                  </ul>
                </div>
              </div>
            </Reveal>

            {/* durable */}
            <Reveal delay={80} className="border-b border-r border-rule-strong p-6 md:col-span-2 sm:p-8">
              <Label>B — Durable steps</Label>
              <h3 className="mt-3 text-[24px] font-medium tracking-[-0.02em]">Crash-safe by default.</h3>
              <ol className="mt-6 space-y-0 font-mono text-[11px]">
                {["analyze-and-plan", "generate-batch-*", "review-batch-*", "open-pull-request", "complete"].map((s, i) => (
                  <li key={s} className="grid grid-cols-[14px_1fr] gap-3">
                    <span className="relative flex justify-center">
                      <span className={`mt-1.5 h-2 w-2 border border-ink ${i < 3 ? "bg-ink" : ""}`} />
                      {i < 4 && <span className="absolute top-4 h-[calc(100%-6px)] w-px bg-rule" />}
                    </span>
                    <span className="pb-3 text-ink">{s}</span>
                  </li>
                ))}
              </ol>
              <p className="text-[13px] leading-relaxed text-slate-ink">Each step is saved by Inngest. A failed run is retried from where it stopped, or refunded.</p>
            </Reveal>

            {/* review gate */}
            <Reveal className="border-b border-r border-rule-strong p-6 md:col-span-3 sm:p-8">
              <Label>C — Self-review gate</Label>
              <h3 className="mt-3 text-[24px] font-medium tracking-[-0.02em]">A second pass before the PR.</h3>
              <div className="mt-6 space-y-3">
                {[
                  ["Imports and paths resolve", 100],
                  ["Called functions exist", 96],
                  ["Assertions match real code", 84],
                  ["I/O is mocked", 90],
                ].map(([k, v]) => (
                  <div key={k as string}>
                    <div className="flex justify-between font-mono text-[10.5px] uppercase tracking-[0.1em] text-slate-ink">
                      <span>{k}</span>
                      <span className="tabular text-ink">{v}</span>
                    </div>
                    <div className="mt-1.5 h-[6px] border border-rule-strong">
                      <div className="h-full bg-ink" style={{ width: `${v}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink">Fig. 2 — Example checks, sample scores</p>
            </Reveal>

            {/* providers */}
            <Reveal delay={80} className="border-b border-r border-rule-strong p-6 md:col-span-3 sm:p-8">
              <Label>D — Pluggable model</Label>
              <h3 className="mt-3 text-[24px] font-medium tracking-[-0.02em]">One variable to switch.</h3>
              <div className="mt-6 border border-rule-strong font-mono text-[12px]">
                {[
                  ["openai-compatible", "gemini-3.5-flash-lite", "Default · Gemini API, or any /v1 endpoint"],
                  ["ollama", "qwen3.5:4b", "Self-host · free · local"],
                  ["anthropic", "Claude", "Paid API key"],
                ].map(([p, m, n], i) => (
                  <div key={p} className={`grid grid-cols-[1fr_auto] gap-3 px-4 py-3 ${i > 0 ? "border-t border-rule" : ""} ${i === 0 ? "bg-stone" : ""}`}>
                    <span className="min-w-0">
                      <span className="text-ink">LLM_PROVIDER={p}</span>
                      <span className="block truncate text-[11px] text-slate-ink">{n}</span>
                    </span>
                    <span className="text-[11px] text-slate-ink">{m}</span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------- 03 frameworks */}
      <section id="frameworks" className="scroll-mt-14 border-t border-rule bg-stone/60">
        <div className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8 sm:py-24">
          <SectionHead
            index="03"
            label="Frameworks"
            title={
              <>
                Writes tests the way <span className="font-serif font-normal italic text-vermilion">your repo</span> already does.
              </>
            }
            note="The framework is detected from your manifests, not guessed. Files go where your existing tests live."
          />
          <Reveal className="mt-12">
            <Frameworks />
          </Reveal>
        </div>
      </section>

      {/* --------------------------------------------------- 04 connectors */}
      <section id="connectors" className="scroll-mt-14 border-t border-rule">
        <div className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8 sm:py-24">
          <SectionHead
            index="04"
            label="Connectors"
            title="Built on parts you already trust."
            note="Hover a cell for its role. Runners decide the test style, the model writes, Inngest keeps every step, Neon stores the runs."
          />
          <div className="mt-12 grid grid-cols-2 border-l border-t border-rule-strong sm:grid-cols-3 lg:grid-cols-6">
            {CONNECTORS.map((c, i) => (
              <div
                key={c.name}
                tabIndex={0}
                className="connector-cell group relative flex aspect-[4/3] flex-col justify-between border-b border-r border-rule-strong p-4 outline-none transition-colors hover:bg-ink focus-visible:bg-ink"
              >
                <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-ink group-hover:text-[#A39D92] group-focus-visible:text-[#A39D92]">
                  {String(i + 1).padStart(2, "0")} · {c.kind}
                </span>
                <span className="text-[20px] font-medium tracking-[-0.02em] text-ink group-hover:text-paper group-focus-visible:text-paper">
                  {c.name}
                </span>
                <span className="scope-tag absolute right-3 top-3 border border-vermilion px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-vermilion">
                  {c.scope}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ 05 pricing */}
      <section id="pricing" className="scroll-mt-14 border-t border-rule">
        <div className="mx-auto max-w-[1320px] px-4 py-20 sm:px-8 sm:py-24">
          <SectionHead
            index="05"
            label="Ledger"
            title={
              <>
                Pay per run. <span className="font-serif font-normal italic text-slate-ink">Or nothing.</span>
              </>
            }
            note={`Hosted runs cost ${CREDITS_PER_RUN} credits, paid in rupees through Razorpay (UPI, cards, netbanking). Failed runs are refunded. Self-host with Ollama and it costs nothing at all.`}
          />

          <div className="mt-12 border-t border-rule-strong">
            <div className="hidden grid-cols-12 border-b border-rule py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-ink md:grid">
              <span className="col-span-3">Pack</span>
              <span className="col-span-3">Credits</span>
              <span className="col-span-3">Runs</span>
              <span className="col-span-3 text-right">Price</span>
            </div>
            <div className="grid grid-cols-12 items-center gap-y-1 border-b border-rule py-5">
              <span className="col-span-6 text-[22px] font-medium tracking-[-0.02em] md:col-span-3">Self-hosted</span>
              <span className="col-span-6 text-right font-mono text-[13px] text-slate-ink md:col-span-3 md:text-left">Unlimited</span>
              <span className="col-span-6 font-mono text-[13px] text-slate-ink md:col-span-3">Your GPU, your rules</span>
              <span className="tabular col-span-6 text-right text-[26px] font-medium tracking-[-0.03em] md:col-span-3">{formatPrice(0)}</span>
            </div>
            {CREDIT_PACKS.map((p) => (
              <Link
                key={p.id}
                href="/pricing"
                className="group grid grid-cols-12 items-center gap-y-1 border-b border-rule py-5 transition-colors hover:bg-stone"
              >
                <span className="col-span-6 flex items-center gap-3 text-[22px] font-medium tracking-[-0.02em] md:col-span-3">
                  {p.name}
                  {"popular" in p && p.popular && (
                    <span className="border border-vermilion px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-vermilion">
                      Most picked
                    </span>
                  )}
                </span>
                <span className="tabular col-span-6 text-right font-mono text-[13px] text-slate-ink md:col-span-3 md:text-left">
                  {p.credits.toLocaleString("en-US")}
                </span>
                <span className="col-span-6 font-mono text-[13px] text-slate-ink md:col-span-3">{p.blurb}</span>
                <span className="col-span-6 flex items-center justify-end gap-3 md:col-span-3">
                  <span className="tabular text-[26px] font-medium tracking-[-0.03em]">{formatPrice(p.amount)}</span>
                  <span className="text-slate-ink transition-transform group-hover:translate-x-0.5 group-hover:text-vermilion">
                    <Arrow />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ CTA */}
      <section className="border-t border-rule-strong bg-ink text-paper">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-8 px-4 py-16 sm:px-8 md:flex-row md:items-end">
          <h2 className="max-w-3xl text-[clamp(2.2rem,5vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.04em]">
            Point it at a repo. <span className="font-serif font-normal italic text-vermilion">Review the PR.</span>
          </h2>
          <Link
            href="/workspace"
            className="flex h-12 shrink-0 items-center gap-3 border border-paper px-6 font-mono text-[11.5px] uppercase tracking-[0.12em] transition-colors hover:border-vermilion hover:bg-vermilion hover:text-cream"
          >
            Open the workspace <Arrow />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
