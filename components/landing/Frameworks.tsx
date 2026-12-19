"use client";

import { useState } from "react";

const FRAMEWORKS = [
  {
    key: "ts",
    label: "TypeScript / JS",
    runners: "Vitest, Jest",
    detects: "package.json devDependencies, vitest/jest config",
    placement: "Next to source in __tests__/, or the repo's existing test dir",
    file: "src/lib/__tests__/slug.test.ts",
    code: `import { describe, it, expect } from "vitest";
import { slugify } from "../slug";

describe("slugify", () => {
  it("lowercases and joins words with dashes", () => {
    expect(slugify("Hello World")).toBe("hello-world");
  });

  it("strips characters that are not url-safe", () => {
    expect(slugify("Rock & Roll!")).toBe("rock-roll");
  });
});`,
  },
  {
    key: "py",
    label: "Python",
    runners: "pytest",
    detects: "pyproject.toml, requirements*.txt, conftest.py",
    placement: "tests/ mirroring the package path",
    file: "tests/test_dates.py",
    code: `from datetime import date
from app.utils.dates import business_days_between

def test_skips_weekends():
    assert business_days_between(date(2026, 1, 2), date(2026, 1, 6)) == 2

def test_same_day_is_zero():
    d = date(2026, 3, 4)
    assert business_days_between(d, d) == 0`,
  },
  {
    key: "go",
    label: "Go",
    runners: "go test",
    detects: "go.mod",
    placement: "*_test.go in the same package",
    file: "internal/text/wrap_test.go",
    code: `package text

import "testing"

func TestWrapBreaksAtWidth(t *testing.T) {
\tgot := Wrap("the quick brown fox", 9)
\twant := "the quick\\nbrown fox"
\tif got != want {
\t\tt.Fatalf("got %q, want %q", got, want)
\t}
}`,
  },
  {
    key: "jvm",
    label: "Java / Ruby",
    runners: "JUnit 5, RSpec",
    detects: "pom.xml, build.gradle, Gemfile",
    placement: "src/test/java/…, spec/…",
    file: "spec/money_spec.rb",
    code: `require "money"

RSpec.describe Money do
  it "adds amounts in the same currency" do
    expect(Money.new(5, "USD") + Money.new(7, "USD")).to eq(Money.new(12, "USD"))
  end

  it "refuses to mix currencies" do
    expect { Money.new(1, "USD") + Money.new(1, "EUR") }.to raise_error(ArgumentError)
  end
end`,
  },
];

export default function Frameworks() {
  const [active, setActive] = useState(0);
  const f = FRAMEWORKS[active];

  return (
    <div className="border border-rule-strong bg-sheet">
      <div role="tablist" className="grid grid-cols-2 border-b border-rule-strong md:grid-cols-4">
        {FRAMEWORKS.map((x, i) => (
          <button
            key={x.key}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`border-rule-strong py-3 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors ${
              i % 2 === 1 ? "border-l" : ""
            } ${i >= 2 ? "border-t md:border-t-0" : ""} ${i === 2 ? "md:border-l" : ""} ${
              i === active ? "bg-ink text-paper" : "text-slate-ink hover:bg-stone hover:text-ink"
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-12">
        <dl className="border-b border-rule-strong md:col-span-5 md:border-b-0 md:border-r">
          {[
            ["Runners", f.runners],
            ["Detected from", f.detects],
            ["Placement", f.placement],
            ["Overwrites", "Never: existing paths are skipped"],
            ["Output", "One commit on ai-tests/run-<id>"],
          ].map(([k, v], i) => (
            <div key={k} className={`grid grid-cols-[120px_1fr] gap-3 px-5 py-3.5 ${i > 0 ? "border-t border-rule" : ""}`}>
              <dt className="pt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink">{k}</dt>
              <dd className="text-[14px] leading-snug text-ink">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="min-w-0 md:col-span-7">
          <div className="flex items-center justify-between border-b border-rule px-5 py-2.5 font-mono text-[10.5px] text-slate-ink">
            <span className="truncate text-ink">{f.file}</span>
            <span className="shrink-0 pl-3 uppercase tracking-[0.12em]">Sample output</span>
          </div>
          <pre className="overflow-x-auto px-5 py-4 font-mono text-[12.5px] leading-[1.7] text-ink">
            <code>{f.code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
