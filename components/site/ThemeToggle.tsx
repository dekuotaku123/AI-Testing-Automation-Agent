"use client";

import { useEffect, useState } from "react";

type Theme = "paper" | "graphite";

/** Switches between the archival-paper and graphite themes. */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("paper");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    if (current === "graphite") setTheme("graphite");
  }, []);

  function toggle() {
    const next: Theme = theme === "paper" ? "graphite" : "paper";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* storage blocked */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === "paper" ? "graphite" : "paper"} theme`}
      className={`flex h-8 items-center gap-2 border border-rule px-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink transition-colors hover:border-rule-strong hover:text-ink ${className}`}
    >
      <span className="relative h-2.5 w-2.5 border border-current">
        <span className={`absolute inset-y-0 left-0 bg-current transition-all ${theme === "graphite" ? "w-full" : "w-1/2"}`} />
      </span>
      {theme === "paper" ? "Paper" : "Graphite"}
    </button>
  );
}
