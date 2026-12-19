"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Wordmark from "@/components/custom/Wordmark";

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
      <div className="mx-auto grid h-16 max-w-[1200px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8">
        <Link href="/" aria-label="AI Testing Agent home" className="justify-self-start">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-8 text-[14px] text-foreground/60 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="transition-colors hover:text-foreground">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="col-start-3 flex items-center gap-5 justify-self-end">
          <Link href="/sign-in" className="hidden text-[14px] text-foreground/70 transition-colors hover:text-foreground sm:inline">
            Sign in
          </Link>
          <Link
            href="/workspace"
            className="inline-flex h-9 items-center rounded-[10px] bg-brand px-4 text-[14px] font-semibold text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] transition-colors hover:bg-brand-soft"
          >
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}
