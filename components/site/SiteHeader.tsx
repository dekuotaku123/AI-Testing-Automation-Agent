"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";

export type NavLink = { href: string; label: string };

const LANDING_LINKS: NavLink[] = [
  { href: "/#workbench", label: "Workbench" },
  { href: "/#architecture", label: "Architecture" },
  { href: "/#frameworks", label: "Frameworks" },
  { href: "/#credits", label: "Credits" },
];

/**
 * Sticky paper header. Pass `links` and `right` to reuse it inside the app.
 */
export default function SiteHeader({
  links = LANDING_LINKS,
  right,
}: {
  links?: NavLink[];
  right?: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-rule-strong bg-paper/92 backdrop-blur-[6px]">
      <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-8">
        <Brand />

        <nav className="hidden h-full items-stretch border-x border-rule md:flex">
          {links.map((l, i) => {
            const active = !l.href.includes("#") && pathname?.startsWith(l.href);
            const external = l.href.startsWith("http");
            return (
              <Link
                key={l.href}
                href={l.href}
                target={external ? "_blank" : undefined}
                className={`relative flex items-center px-5 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors ${
                  i > 0 ? "border-l border-rule" : ""
                } ${active ? "text-ink" : "text-slate-ink hover:bg-stone hover:text-ink"}`}
              >
                {l.label}
                {active && <span className="absolute inset-x-0 -bottom-px h-[2px] bg-vermilion" />}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {right ?? (
            <>
              <span className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink lg:flex">
                <span className="pulse-dot h-1.5 w-1.5 bg-forest" />
                Model: Gemini 3.5 Flash-Lite
              </span>
              <ThemeToggle className="hidden sm:flex" />
              <Link
                href="/workspace"
                className="flex h-8 items-center border border-rule-strong bg-ink px-3.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-paper transition-colors hover:border-vermilion hover:bg-vermilion hover:text-cream"
              >
                Get started
              </Link>
            </>
          )}
        </div>
      </div>

      {/* mobile nav row */}
      <nav className="flex overflow-x-auto border-t border-rule md:hidden">
        {links.map((l, i) => (
          <Link
            key={l.href}
            href={l.href}
            className={`flex-1 whitespace-nowrap px-3 py-2.5 text-center font-mono text-[9.5px] uppercase tracking-[0.12em] text-slate-ink ${
              i > 0 ? "border-l border-rule" : ""
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
