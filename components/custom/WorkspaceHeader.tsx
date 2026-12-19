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
    <header className="frost sticky top-0 z-40 border-b border-line">
      <div className="mx-auto flex h-16 max-w-6xl items-center px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <LogoMark size={24} />
          <span className="hidden font-display text-[15px] font-semibold tracking-[-0.01em] sm:inline">AI Testing Agent</span>
        </Link>

        <nav className="ml-10 flex h-full items-center gap-6 text-[13.5px]">
          {LINKS.map((l) => {
            const active = pathname?.startsWith(l.href);
            const external = l.href.startsWith("http");
            return (
              <Link
                key={l.href}
                href={l.href}
                target={external ? "_blank" : undefined}
                className={`relative flex h-full items-center transition-colors ${
                  active ? "text-foreground" : "text-foreground/55 hover:text-foreground"
                }`}
              >
                {l.label}
                {active && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand" />}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          {userDetail && (
            <span className="hidden items-center gap-1.5 font-mono text-[11.5px] text-foreground/60 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              {userDetail.credits} credits
            </span>
          )}
          <UserButton />
        </div>
      </div>
    </header>
  );
}
