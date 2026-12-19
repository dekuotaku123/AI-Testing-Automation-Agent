import Link from "next/link";

const REPO = "https://github.com/dekuotaku123/AI-Testing-Automation-Agent";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/workspace", label: "Workspace" },
      { href: "/#credits", label: "Credits" },
      { href: "/#workbench", label: "Workbench" },
    ],
  },
  {
    title: "System",
    links: [
      { href: "/#architecture", label: "Architecture" },
      { href: "/#frameworks", label: "Frameworks" },
      { href: "/#connectors", label: "Connectors" },
    ],
  },
  {
    title: "Source",
    links: [
      { href: REPO, label: "GitHub" },
      { href: `${REPO}#readme`, label: "Readme" },
      { href: `${REPO}/issues`, label: "Issues" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-rule-strong">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-14 sm:px-8 md:grid-cols-12">
        <div className="md:col-span-6">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-ink">Index</p>
          <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-slate-ink">
            An agent that reads a repository, writes the tests it is missing, reviews them, and opens one pull request.
          </p>
        </div>
        {COLUMNS.map((c) => (
          <div key={c.title} className="md:col-span-2 md:col-start-auto">
            <p className="border-b border-rule pb-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-ink">{c.title}</p>
            <ul className="mt-3 space-y-2">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    target={l.href.startsWith("http") ? "_blank" : undefined}
                    className="text-[14px] text-ink underline-offset-4 hover:text-vermilion hover:underline"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="overflow-hidden border-t border-rule px-4 sm:px-8">
        <p
          aria-hidden
          className="mx-auto max-w-[1320px] select-none whitespace-nowrap py-4 text-[clamp(2.6rem,10.4vw,9.5rem)] font-medium leading-[0.9] tracking-[-0.055em] text-ink"
        >
          AI Testing <span className="font-serif font-normal italic tracking-[-0.03em] text-vermilion">Agent</span>
        </p>
      </div>

      <div className="border-t border-rule-strong">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 py-4 font-mono text-[10px] uppercase tracking-[0.12em] text-slate-ink sm:px-8">
          <span>© {new Date().getFullYear()} AI Testing Agent</span>
          <span>Open source · MIT</span>
          <span className="flex items-center gap-2">
            Next.js · Inngest · Gemini
          </span>
        </div>
      </div>
    </footer>
  );
}
