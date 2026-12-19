"use client";

import { useState } from "react";

type Step = { name: string; detail: string; t: string };
type Run = {
  id: string;
  repo: string;
  framework: string;
  files: number;
  score: number;
  steps: Step[];
  file: string;
  diff: string[];
  notes: string[];
};

const RUNS: Run[] = [
  {
    id: "R-0142",
    repo: "acme/storefront",
    framework: "Vitest",
    files: 3,
    score: 86,
    file: "src/lib/__tests__/price.test.ts",
    steps: [
      { name: "analyze-and-plan", detail: "214 files scanned · 3 targets", t: "00:14" },
      { name: "generate-batch-0", detail: "price.ts, slug.ts", t: "01:22" },
      { name: "generate-batch-1", detail: "cart.ts", t: "02:05" },
      { name: "review-batch-0", detail: "2 assertions tightened", t: "02:51" },
      { name: "finalize-review", detail: "score 86 / 100", t: "03:02" },
    ],
    diff: [
      `import { describe, it, expect } from "vitest";`,
      `import { formatPrice } from "../price";`,
      ``,
      `describe("formatPrice", () => {`,
      `  it("formats cents as dollars", () => {`,
      `    expect(formatPrice(1999)).toBe("$19.99");`,
      `  });`,
      ``,
      `  it("handles zero", () => {`,
      `    expect(formatPrice(0)).toBe("$0.00");`,
      `  });`,
      ``,
      `  it("rejects negative amounts", () => {`,
      `    expect(() => formatPrice(-1)).toThrow(RangeError);`,
      `  });`,
      `});`,
    ],
    notes: ["Covers the zero and negative branches", "No network access", "Imports match the existing alias"],
  },
  {
    id: "R-0141",
    repo: "acme/billing-api",
    framework: "pytest",
    files: 2,
    score: 74,
    file: "tests/test_invoice.py",
    steps: [
      { name: "analyze-and-plan", detail: "88 files scanned · 2 targets", t: "00:09" },
      { name: "generate-batch-0", detail: "invoice.py, tax.py", t: "01:31" },
      { name: "review-batch-0", detail: "1 fixture rewritten", t: "02:18" },
      { name: "finalize-review", detail: "score 74 / 100", t: "02:24" },
    ],
    diff: [
      `import pytest`,
      `from app.invoice import total_with_tax`,
      ``,
      `def test_adds_tax_to_subtotal():`,
      `    assert total_with_tax(100, rate=0.2) == 120`,
      ``,
      `def test_rounds_to_cents():`,
      `    assert total_with_tax(9.99, rate=0.075) == 10.74`,
      ``,
      `def test_rejects_negative_rate():`,
      `    with pytest.raises(ValueError):`,
      `        total_with_tax(10, rate=-0.1)`,
    ],
    notes: ["Rounding case added in review", "One planned target skipped: needs DB", "Uses plain asserts, no new deps"],
  },
  {
    id: "R-0140",
    repo: "acme/edge-cache",
    framework: "go test",
    files: 1,
    score: 91,
    file: "internal/cache/lru_test.go",
    steps: [
      { name: "analyze-and-plan", detail: "41 files scanned · 1 target", t: "00:06" },
      { name: "generate-batch-0", detail: "lru.go", t: "00:58" },
      { name: "review-batch-0", detail: "no changes needed", t: "01:30" },
      { name: "finalize-review", detail: "score 91 / 100", t: "01:33" },
    ],
    diff: [
      `package cache`,
      ``,
      `import "testing"`,
      ``,
      `func TestEvictsLeastRecentlyUsed(t *testing.T) {`,
      `\tc := NewLRU(2)`,
      `\tc.Put("a", 1)`,
      `\tc.Put("b", 2)`,
      `\tc.Get("a")`,
      `\tc.Put("c", 3)`,
      `\tif _, ok := c.Get("b"); ok {`,
      `\t\tt.Fatal("expected b to be evicted")`,
      `\t}`,
      `}`,
    ],
    notes: ["Table-free test, mirrors repo style", "Exercises the eviction path", "Same package, no exported changes"],
  },
];


function Dial({ score }: { score: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 84 84" className="h-24 w-24" role="img" aria-label={`Review score ${score} out of 100`}>
      <circle cx="42" cy="42" r={r} fill="none" stroke="#2F2D29" strokeWidth="6" />
      <circle
        cx="42"
        cy="42"
        r={r}
        fill="none"
        stroke={score >= 80 ? "#3E9A6E" : "#E03E1A"}
        strokeWidth="6"
        strokeDasharray={`${(score / 100) * c} ${c}`}
        transform="rotate(-90 42 42)"
        style={{ transition: "stroke-dasharray .6s cubic-bezier(.22,1,.36,1)" }}
      />
      <text x="42" y="47" textAnchor="middle" fontSize="18" fontFamily="var(--font-jetbrains)" fill="#F4F1EA">
        {score}
      </text>
    </svg>
  );
}

export default function Workbench() {
  const [selected, setSelected] = useState(0);
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const run = RUNS[selected];
  const isOpen = opened[run.id] ?? false;

  async function copy() {
    try {
      await navigator.clipboard.writeText(run.diff.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard blocked */
    }
  }

  function download() {
    const blob = new Blob([run.diff.join("\n") + "\n"], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = run.file.split("/").pop() ?? "test.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="border border-[#3A3833] bg-[#161513] text-cream">
      {/* title bar */}
      <div className="flex items-center justify-between border-b border-[#3A3833] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A39D92]">
        <span className="flex items-center gap-2">
          <span className="pulse-dot h-1.5 w-1.5 bg-vermilion" />
          Execution workbench
        </span>
        <span className="border border-[#3A3833] px-1.5 py-0.5 text-[9px]">Sample data</span>
      </div>

      <div className="grid lg:grid-cols-12">
        {/* queue */}
        <div className="border-b border-[#3A3833] lg:col-span-3 lg:border-b-0 lg:border-r">
          <p className="px-4 pb-2 pt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A39D92]">Run queue</p>
          <ul className="workbench-scroll flex overflow-x-auto lg:block">
            {RUNS.map((r, i) => (
              <li key={r.id} className="min-w-[200px] lg:min-w-0">
                <button
                  onClick={() => setSelected(i)}
                  className={`w-full border-t border-[#2F2D29] px-4 py-3 text-left transition-colors ${
                    i === selected ? "bg-[#1F1E1B]" : "hover:bg-[#1A1917]"
                  }`}
                >
                  <span className="flex items-center justify-between font-mono text-[10.5px] text-[#A39D92]">
                    {r.id}
                    {i === selected && <span className="h-1.5 w-1.5 bg-vermilion" />}
                  </span>
                  <span className="mt-1 block truncate text-[14px] text-cream">{r.repo}</span>
                  <span className="mt-1 block font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#A39D92]">
                    {r.framework} · {r.files} {r.files === 1 ? "file" : "files"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* trace + diff */}
        <div className="min-w-0 border-b border-[#3A3833] lg:col-span-6 lg:border-b-0 lg:border-r">
          <div className="border-b border-[#3A3833] px-4 py-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A39D92]">Trace · durable steps</p>
            <ol className="mt-3 space-y-1.5">
              {run.steps.map((s, i) => (
                <li key={s.name} className="grid grid-cols-[18px_1fr_auto] items-baseline gap-2 font-mono text-[11.5px]">
                  <span className="text-[#3E9A6E]">✓</span>
                  <span className="min-w-0 truncate">
                    <span className="text-cream">{s.name}</span>
                    <span className="hidden text-[#A39D92] sm:inline"> — {s.detail}</span>
                  </span>
                  <span className="tabular text-[#6F6A61]">{s.t}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <div className="flex items-center justify-between border-b border-[#2F2D29] px-4 py-2 font-mono text-[10.5px]">
              <span className="truncate text-cream">{run.file}</span>
              <span className="shrink-0 pl-3 text-[#3E9A6E]">+{run.diff.length} new file</span>
            </div>
            <pre className="workbench-scroll max-h-[300px] overflow-auto py-2 font-mono text-[12px] leading-[1.65]">
              {run.diff.map((line, i) => (
                <div key={i} className="grid grid-cols-[36px_14px_1fr] bg-[#3E9A6E]/[0.06]">
                  <span className="select-none pr-2 text-right text-[#57534E]">{i + 1}</span>
                  <span className="select-none text-[#3E9A6E]">+</span>
                  <span className="whitespace-pre text-[#E6E1D6]">{line || " "}</span>
                </div>
              ))}
            </pre>
          </div>
        </div>

        {/* review gate */}
        <div className="relative lg:col-span-3">
          <div className="px-4 py-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A39D92]">Review gate</p>
            <div className="mt-3 flex items-center gap-4">
              <Dial score={run.score} />
              <div className="font-mono text-[10.5px] uppercase leading-relaxed tracking-[0.1em] text-[#A39D92]">
                Self-review
                <br />
                score / 100
              </div>
            </div>
            <ul className="mt-4 space-y-2 border-t border-[#2F2D29] pt-4 text-[13px] leading-snug text-[#D6D0C4]">
              {run.notes.map((n) => (
                <li key={n} className="flex gap-2">
                  <span className="mt-[7px] h-1 w-1 shrink-0 bg-[#A39D92]" />
                  {n}
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-3 border-t border-[#3A3833] font-mono text-[10px] uppercase tracking-[0.12em]">
            <button
              onClick={() => setOpened((p) => ({ ...p, [run.id]: true }))}
              className="bg-vermilion py-3 text-cream transition-colors hover:bg-[#C4341A]"
            >
              Open PR
            </button>
            <button
              onClick={copy}
              className="border-l border-[#3A3833] py-3 text-[#D6D0C4] transition-colors hover:bg-[#1F1E1B]"
            >
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              onClick={download}
              className="border-l border-[#3A3833] py-3 text-[#D6D0C4] transition-colors hover:bg-[#1F1E1B]"
            >
              Save
            </button>
          </div>

          {isOpen && (
            <div
              key={run.id}
              aria-live="polite"
              className="stamp-animate pointer-events-none absolute right-4 top-6 border-2 border-[#3E9A6E] px-3 py-1.5 font-mono text-[12px] font-semibold uppercase tracking-[0.16em] text-[#3E9A6E]"
            >
              PR opened
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
