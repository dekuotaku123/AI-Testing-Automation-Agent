"use client";

import { useState } from "react";

const STAGES = ["Ingest repo", "Scan tree", "Plan targets", "Write tests", "Self-review", "Open PR"];

const LANGS = {
  typescript: {
    label: "TypeScript",
    framework: "Vitest",
    targets: "src/lib/price.ts, src/lib/slug.ts",
    command: "npx vitest run",
    output: "src/lib/__tests__/price.test.ts",
  },
  python: {
    label: "Python",
    framework: "pytest",
    targets: "app/billing.py, app/utils/dates.py",
    command: "pytest -q",
    output: "tests/test_billing.py",
  },
  go: {
    label: "Go",
    framework: "go test",
    targets: "internal/cache/lru.go",
    command: "go test ./...",
    output: "internal/cache/lru_test.go",
  },
} as const;

type LangKey = keyof typeof LANGS;

// Two rows of three nodes joined by a single routed line.
const NODES = STAGES.map((label, i) => {
  const row = i < 3 ? 0 : 1;
  const col = row === 0 ? i : 5 - i;
  return { label, x: 22 + col * 128, y: 34 + row * 104, n: String(i + 1).padStart(2, "0") };
});
const W = 108;
const H = 40;
const PATH = `M ${NODES[0].x + W / 2} ${NODES[0].y + H / 2} H ${NODES[2].x + W / 2} V ${NODES[3].y + H / 2} H ${NODES[5].x + W / 2}`;

export default function HeroBlueprint() {
  const [lang, setLang] = useState<LangKey>("typescript");
  const spec = LANGS[lang];

  return (
    <div className="crosshair crosshair-tl crosshair-br border border-rule-strong bg-sheet">
      {/* tabs */}
      <div role="tablist" aria-label="Language" className="grid grid-cols-3 border-b border-rule-strong">
        {(Object.keys(LANGS) as LangKey[]).map((k, i) => (
          <button
            key={k}
            role="tab"
            aria-selected={lang === k}
            onClick={() => setLang(k)}
            className={`py-2.5 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors ${
              i > 0 ? "border-l border-rule-strong" : ""
            } ${lang === k ? "bg-ink text-paper" : "text-slate-ink hover:bg-stone hover:text-ink"}`}
          >
            {LANGS[k].label}
          </button>
        ))}
      </div>

      {/* blueprint */}
      <div className="blueprint-bg relative border-b border-rule">
        <div className="flex items-center justify-between px-4 pt-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-ink">
          <span>Fig. 1 — Run pipeline</span>
          <span>Sample</span>
        </div>
        <svg viewBox="0 0 400 190" className="block w-full" role="img" aria-label="Pipeline: ingest repo, scan tree, plan targets, write tests, self-review, open pull request">
          <path d={PATH} fill="none" stroke="var(--rule-hairline)" strokeWidth={1.5} />
          <path d={PATH} fill="none" stroke="#E03E1A" strokeWidth={2} className="signal-flow-active" />
          {NODES.map((n, i) => (
            <g key={n.label}>
              <rect
                x={n.x}
                y={n.y}
                width={W}
                height={H}
                fill="var(--bg-card)"
                stroke={i === 5 ? "#E03E1A" : "var(--rule-strong)"}
                strokeWidth={1}
              />
              <text x={n.x + 8} y={n.y + 14} fontSize={8} fontFamily="var(--font-jetbrains)" fill="var(--ink-secondary)" letterSpacing="0.08em">
                {n.n}
              </text>
              <text x={n.x + 8} y={n.y + 30} fontSize={10.5} fontFamily="var(--font-jetbrains)" fill="var(--ink-primary)" letterSpacing="0.04em">
                {n.label.toUpperCase()}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* readout */}
      <dl className="grid grid-cols-[auto_1fr] font-mono text-[11px]">
        {[
          ["Framework", spec.framework],
          ["Targets", spec.targets],
          ["Run", spec.command],
          ["Writes", spec.output],
          ["Action", "Opens 1 PR on a new branch"],
        ].map(([k, v], i) => (
          <div key={k} className={`contents`}>
            <dt className={`px-4 py-2 uppercase tracking-[0.12em] text-slate-ink ${i > 0 ? "border-t border-rule" : ""}`}>{k}</dt>
            <dd className={`min-w-0 truncate border-l border-rule px-4 py-2 text-ink ${i > 0 ? "border-t" : ""}`}>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
