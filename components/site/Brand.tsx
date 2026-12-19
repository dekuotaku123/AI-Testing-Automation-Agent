import Link from "next/link";

/** Plain typographic name: no mark, just set type. */
export default function Brand({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="AI Testing Agent home"
      className={`group flex items-baseline gap-2 font-mono text-[12px] font-medium uppercase tracking-[0.16em] text-ink ${className}`}
    >
      <span>AI Testing</span>
      <span className="font-serif text-[19px] normal-case italic tracking-normal text-vermilion">Agent</span>
    </Link>
  );
}
