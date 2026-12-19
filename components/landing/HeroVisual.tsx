/**
 * Illustrative product mockup for the hero: a coverage trend card, a
 * tests-per-file card and a PR toast. Sample data, labelled as such.
 */

const COVERAGE = [42, 45, 44, 51, 55, 54, 61, 66, 64, 72, 78, 81, 87.4];
const TESTS_PER_FILE = [
  { file: "auth.ts", tests: 9 },
  { file: "cart.ts", tests: 14 },
  { file: "price.ts", tests: 6 },
  { file: "slug.ts", tests: 4 },
];

function AreaChart() {
  const w = 520;
  const h = 150;
  const min = 30;
  const max = 100;
  const x = (i: number) => (i / (COVERAGE.length - 1)) * w;
  const y = (v: number) => h - ((v - min) / (max - min)) * h;
  const line = COVERAGE.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${w},${h} L0,${h} Z`;
  const last = COVERAGE.length - 1;

  return (
    <svg viewBox={`0 0 ${w} ${h + 4}`} className="h-36 w-full" preserveAspectRatio="none" role="img" aria-label="Sample coverage rising from 42% to 87% over 13 runs">
      <defs>
        <linearGradient id="cov-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c8f53c" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#c8f53c" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((t) => (
        <line key={t} x1="0" x2={w} y1={h * t} y2={h * t} stroke="#243018" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
      <path d={area} fill="url(#cov-fill)" />
      <path d={line} fill="none" stroke="#c8f53c" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <circle cx={x(last)} cy={y(COVERAGE[last])} r="4" fill="#c8f53c" stroke="#11170b" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function HeroVisual() {
  const maxTests = Math.max(...TESTS_PER_FILE.map((t) => t.tests));
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      {/* Main dark card */}
      <div className="rounded-3xl border border-border bg-card p-6 shadow-[0_40px_120px_-40px_rgba(200,245,60,0.35)] sm:p-8 lg:mr-48">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Line coverage · sample repo</p>
            <p className="mt-2 text-5xl font-black tracking-tight sm:text-6xl">87.4%</p>
            <p className="mt-1 text-sm text-brand">+45.4 pts since the first agent run</p>
          </div>
          <span className="hidden rounded-full border border-border px-3 py-1 text-xs text-muted-foreground sm:inline">13 runs</span>
        </div>
        <div className="mt-6">
          <AreaChart />
        </div>
      </div>

      {/* Floating light card */}
      <div className="mt-4 rounded-2xl bg-[#f3f7ea] p-5 text-[#0a0d06] shadow-2xl lg:absolute lg:-right-2 lg:top-16 lg:mt-0 lg:w-64">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4b5a35]">Tests written per file</p>
        <ul className="mt-4 space-y-3">
          {TESTS_PER_FILE.map((t) => (
            <li key={t.file} className="grid grid-cols-[64px_1fr_24px] items-center gap-2 text-xs">
              <span className="truncate font-mono">{t.file}</span>
              <span className="h-2.5 rounded-full bg-[#dfe7cd]">
                <span
                  className={`block h-full rounded-full ${t.tests === maxTests ? "bg-[#0a0d06]" : "bg-[#9fb46a]"}`}
                  style={{ width: `${(t.tests / maxTests) * 100}%` }}
                />
              </span>
              <span className="text-right font-semibold tabular-nums">{t.tests}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* PR toast */}
      <div className="mt-4 flex items-center gap-3 rounded-2xl bg-brand px-4 py-3 text-sm font-semibold text-primary-foreground shadow-xl lg:absolute lg:-bottom-6 lg:right-24 lg:mt-0">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-foreground text-brand">✓</span>
        PR #42 opened · 33 tests added
      </div>
    </div>
  );
}
