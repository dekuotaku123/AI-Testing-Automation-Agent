"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext } from "react";
import { UserButton } from "@clerk/nextjs";
import { UserDetailContext } from "@/context/UserDetailContext";
import LogoMark from "./LogoMark";

const LINKS = [
  { href: "/workspace", label: "Workspace" },
  { href: "/pricing", label: "Pricing" },
  { href: "https://github.com/dekuotaku123/AI-Testing-Automation-Agent/issues", label: "Support" },
];

export default function WorkspaceHeader() {
  const pathname = usePathname();
  const { userDetail } = useContext(UserDetailContext);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
        <Link href="/" className="flex items-center gap-2.5">
          <LogoMark />
          <span className="hidden text-lg font-extrabold tracking-tight sm:inline">AI Testing Agent</span>
        </Link>

        <nav className="flex items-center gap-1 rounded-full border border-border bg-card p-1 text-sm">
          {LINKS.map((l) => {
            const active = pathname?.startsWith(l.href);
            const external = l.href.startsWith("http");
            return (
              <Link
                key={l.href}
                href={l.href}
                target={external ? "_blank" : undefined}
                className={`rounded-full px-4 py-1.5 transition-colors ${
                  active ? "bg-brand font-semibold text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {userDetail && (
            <span className="hidden rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand sm:inline">
              {userDetail.credits} credits
            </span>
          )}
          <UserButton />
        </div>
      </div>
    </header>
  );
}
