"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext } from "react";
import { UserButton } from "@clerk/nextjs";
import { UserDetailContext } from "@/context/UserDetailContext";

const LINKS = [
  { href: "/workspace", label: "Workspace" },
  { href: "/pricing", label: "Pricing" },
  { href: "https://github.com/dekuotaku123/AI-Testing-Automation-Agent/issues", label: "Support" },
];

export default function WorkspaceHeader() {
  const pathname = usePathname();
  const { userDetail } = useContext(UserDetailContext);

  return (
    <header className="flex w-full items-center justify-between border-b px-6 py-4">
      <Link href="/" className="flex items-center gap-2">
        <Image src="/logo.svg" alt="Logo" width={36} height={36} />
        <span className="hidden font-semibold tracking-tight sm:inline">AI Testing Agent</span>
      </Link>

      <nav>
        <ul className="flex items-center gap-8">
          {LINKS.map((l) => {
            const active = pathname?.startsWith(l.href);
            const external = l.href.startsWith("http");
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  target={external ? "_blank" : undefined}
                  className={`transition-all duration-300 hover:-translate-y-1 hover:text-blue-500 ${
                    active ? "font-medium text-blue-600" : "text-gray-600"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex items-center gap-4">
        {userDetail && (
          <span className="hidden rounded-lg bg-blue-100 px-2 py-0.5 text-sm text-blue-800 sm:inline">
            {userDetail.credits} credits
          </span>
        )}
        <UserButton />
      </div>
    </header>
  );
}
