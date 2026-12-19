/**
 * Product shot for the hero: a sample agent run. Stage list, the test file
 * being reviewed, and the results. All values are illustrative.
 */

const STAGES = [
  { name: "Analyze repo", meta: "142 files", state: "done" },
  { name: "Plan targets", meta: "4 picked", state: "done" },
  { name: "Write tests", meta: "4 files", state: "done" },
  { name: "Self-review", meta: "fixing 2", state: "active" },
  { name: "Open PR", meta: "", state: "todo" },
] as const;

type Tok = [string, string?];
const CODE: Tok[][] = [
  [["import", "k"], [" { describe, it, expect } "], ["from", "k"], [' "vitest"', "s"], [";"]],
  [["import", "k"], [" { applyDiscount } "], ["from", "k"], [' "./pricing"', "s"], [";"]],
  [],
  [["describe", "f"], ["("], ['"applyDiscount"', "s"], [", () => {"]],
  [["  it", "f"], ["("], ['"takes 10% off orders over $100"', "s"], [", () => {"]],
  [["    expect", "f"], ["(applyDiscount("], ["120", "n"], [")).toBe("], ["108", "n"], [");"]],
  [["  });"]],
  [],
  [["  it", "f"], ["("], ['"leaves small orders unchanged"', "s"], [", () => {"]],
  [["    expect", "f"], ["(applyDiscount("], ["40", "n"], [")).toBe("], ["40", "n"], [");"]],
  [["  });"]],
  [],
  [["  it", "f"], ["("], ['"rejects negative totals"', "s"], [", () => {"]],
  [["    expect", "f"], ["(() => applyDiscount("], ["-5", "n"], [")).toThrow();"]],
  [["  });"]],
  [["});"]],
];

const TOKEN_CLASS: Record<string, string> = {
  k: "text-[#b8d86a]",
  s: "text-[#e9f5c4]/75",
  f: "text-[#d6f57a]",
  n: "text-[#f2c879]",
};

const FILES = [
  { file: "pricing.ts", pct: 96 },
  { file: "cart.ts", pct: 88 },
  { file: "auth.ts", pct: 81 },
  { file: "slug.ts", pct: 100 },
];

function Ring({ pct }: { pct: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 84 84" className="h-[84px] w-[84px] -rotate-90" role="img" aria-label={`Sample coverage ${pct}%`}>
      <circle cx="42" cy="42" r={r} fill="none" stroke="rgb(214 245 122 / 0.12)" strokeWidth="7" />
      <circle cx="42" cy="42" r={r} fill="none" stroke="#d6f57a" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(pct / 100) * c} ${c}`} />
    </svg>
  );
}

function StageIcon({ state }: { state: "done" | "active" | "todo" }) {
  if (state === "done")
    return (
      <span className="grid h-[18px] w-[18px] place-items-center rounded-full bg-brand/15 text-[10px] text-brand">✓</span>
    );
  if (state === "active")
    return (
      <span className="grid h-[18px] w-[18px] place-items-center rounded-full border border-brand/60">
        <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-brand" />
      </span>
    );
  return <span className="h-[18px] w-[18px] rounded-full border border-white/15" />;
}

export default function HeroProduct() {
  return (
    <div className="relative mx-auto max-w-[1080px]">
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0f160a]/95 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.7),0_0_0_1px_rgb(214_245_122/0.04)]">
        {/* Top bar */}
        <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3 font-mono text-[11.5px] text-foreground/55">
          <span className="text-foreground/85">acme/checkout-service</span>
          <span className="hidden rounded-md border border-white/10 px-1.5 py-0.5 sm:inline">main</span>
          <span className="ml-auto flex items-center gap-2 text-brand">
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-brand" />
            Run #12 · reviewing
          </span>
          <span className="hidden rounded-md bg-white/[0.04] px-1.5 py-0.5 text-foreground/40 sm:inline">sample</span>
        </div>

        <div className="grid lg:grid-cols-[236px_1fr_250px]">
          {/* Stages */}
          <ol className="hidden space-y-1 border-r border-white/[0.06] p-3 lg:block">
            {STAGES.map((s) => (
              <li
                key={s.name}
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] ${
                  s.state === "active" ? "bg-brand/[0.07] text-foreground" : s.state === "done" ? "text-foreground/75" : "text-foreground/35"
                }`}
              >
                <StageIcon state={s.state} />
                <span className="whitespace-nowrap">{s.name}</span>
                <span className="ml-auto whitespace-nowrap font-mono text-[10.5px] text-foreground/35">{s.meta}</span>
              </li>
            ))}
          </ol>

          {/* Code */}
          <div className="relative min-w-0 overflow-hidden">
            <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2 font-mono text-[11px] text-foreground/45">
              <span className="rounded bg-white/[0.05] px-1.5 py-0.5 text-foreground/80">src/pricing.test.ts</span>
              <span className="text-brand/80">+3 tests</span>
            </div>
            <pre className="overflow-hidden px-4 py-3 font-mono text-[12px] leading-[1.75] text-foreground/85">
              {CODE.map((line, i) => (
                <div key={i} className="flex">
                  <span className="mr-4 w-5 shrink-0 select-none text-right text-foreground/20">{i + 1}</span>
                  <span className="whitespace-pre">
                    {line.map(([t, k], j) => (
                      <span key={j} className={k ? TOKEN_CLASS[k] : undefined}>
                        {t}
                      </span>
                    ))}
                  </span>
                </div>
              ))}
            </pre>
            {/* reviewer scan line */}
            <div className="scan pointer-events-none absolute inset-x-0 top-10 h-16 bg-gradient-to-b from-transparent via-brand/[0.07] to-transparent" />
          </div>

          {/* Results */}
          <div className="space-y-5 border-t border-white/[0.06] p-5 lg:border-l lg:border-t-0">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-foreground/45">Tests passing</p>
              <p className="mt-1 font-display text-[44px] font-semibold leading-none tracking-[-0.03em]">
                <span className="text-lime-grad">24</span>
                <span className="text-foreground/30">/24</span>
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Ring pct={91} />
                <span className="absolute inset-0 grid place-items-center font-display text-lg font-semibold">91%</span>
              </div>
              <p className="text-[12.5px] leading-snug text-foreground/55">
                Line coverage on the files the agent picked
              </p>
            </div>
            <ul className="space-y-2.5">
              {FILES.map((f) => (
                <li key={f.file} className="grid grid-cols-[72px_1fr_34px] items-center gap-2 font-mono text-[11px]">
                  <span className="truncate text-foreground/65">{f.file}</span>
                  <span className="h-1.5 rounded-full bg-white/[0.06]">
                    <span className="block h-full rounded-full bg-brand/80" style={{ width: `${f.pct}%` }} />
                  </span>
                  <span className="text-right tabular-nums text-foreground/55">{f.pct}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
