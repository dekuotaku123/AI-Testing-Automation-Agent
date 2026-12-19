"use client";

import { useContext } from "react";
import { UserButton } from "@clerk/nextjs";
import { UserDetailContext } from "@/context/UserDetailContext";
import SiteHeader from "@/components/site/SiteHeader";
import ThemeToggle from "@/components/site/ThemeToggle";

const LINKS = [
  { href: "/workspace", label: "Workspace" },
  { href: "/pricing", label: "Pricing" },
  { href: "https://github.com/dekuotaku123/AI-Testing-Automation-Agent/issues", label: "Support" },
];

export default function WorkspaceHeader() {
  const { userDetail } = useContext(UserDetailContext);

  return (
    <SiteHeader
      links={userDetail?.isAdmin ? [...LINKS, { href: "/admin", label: "Admin" }] : LINKS}
      right={
        <>
          {userDetail && (
            <span className="hidden items-center gap-2 border border-rule px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-ink sm:flex">
              <span className="h-1.5 w-1.5 bg-vermilion" />
              <span className="tabular">{userDetail.credits}</span> credits
            </span>
          )}
          <ThemeToggle className="hidden sm:flex" />
          <UserButton />
        </>
      }
    />
  );
}
