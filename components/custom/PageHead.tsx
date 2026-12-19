import Link from "next/link";

/** App page heading: mono breadcrumb rule, then a large title. */
export default function PageHead({
  crumb,
  crumbHref,
  title,
  aside,
  children,
}: {
  crumb: string;
  crumbHref?: string;
  title: React.ReactNode;
  aside?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="border-t border-rule-strong pt-3">
      <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-ink">
        {crumbHref ? (
          <Link href={crumbHref} className="hover:text-vermilion">
            ← {crumb}
          </Link>
        ) : (
          crumb
        )}
      </p>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="min-w-0 break-words text-[clamp(2rem,5vw,3.6rem)] font-medium leading-[0.98] tracking-[-0.04em] text-ink">
          {title}
        </h1>
        {aside}
      </div>
      {children}
    </div>
  );
}

export function Notice({ tone = "neutral", children }: { tone?: "neutral" | "good" | "bad"; children: React.ReactNode }) {
  const cls =
    tone === "bad"
      ? "border-vermilion text-vermilion"
      : tone === "good"
        ? "border-forest text-forest"
        : "border-rule-strong text-ink";
  return <p className={`mt-6 border-l-2 bg-sheet px-4 py-3 text-[14px] ${cls}`}>{children}</p>;
}

export function Panel({ label, className = "", children }: { label?: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={`border border-rule-strong bg-sheet ${className}`}>
      {label && (
        <p className="border-b border-rule px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-ink">{label}</p>
      )}
      {children}
    </section>
  );
}
