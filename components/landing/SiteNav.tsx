"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import LogoMark from "@/components/custom/LogoMark";

const LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "https://github.com/dekuotaku123/AI-Testing-Automation-Agent", label: "GitHub" },
];

/** Slim header: blends into the hero, frosts with a hairline once you scroll. */
export default function SiteNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled ? "frost border-line" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <LogoMark size={24} />
          <span className="font-display text-[15px] font-semibold tracking-[-0.01em]">AI Testing Agent</span>
        </Link>

        <nav className="ml-12 hidden items-center gap-7 text-[13.5px] text-foreground/60 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="transition-colors hover:text-foreground">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-5">
          <Link href="/sign-in" className="hidden text-[13.5px] text-foreground/70 transition-colors hover:text-foreground sm:inline">
            Sign in
          </Link>
          <Link
            href="/workspace"
            className="inline-flex h-9 items-center rounded-[10px] bg-brand px-4 text-[13.5px] font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] transition-colors hover:bg-brand-soft"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
