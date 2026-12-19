"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext } from "react";
import { UserButton } from "@clerk/nextjs";
import { UserDetailContext } from "@/context/UserDetailContext";
import Wordmark from "./Wordmark";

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
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8">
        <Link href="/" aria-label="AI Testing Agent home" className="justify-self-start">
          <Wordmark className="!text-[16px] sm:!text-[19px]" />
        </Link>

        <nav className="flex h-full items-center gap-4 text-[13px] sm:gap-6 sm:text-[14px]">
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

        <div className="flex items-center gap-4 justify-self-end">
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
