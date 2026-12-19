const STYLES: Record<string, { label: string; className: string }> = {
  queued: { label: "Queued", className: "border-rule text-slate-ink" },
  analyzing: { label: "Analyzing", className: "border-cobalt text-cobalt" },
  generating: { label: "Writing tests", className: "border-cobalt text-cobalt" },
  reviewing: { label: "Reviewing", className: "border-cobalt text-cobalt" },
  opening_pr: { label: "Opening PR", className: "border-cobalt text-cobalt" },
  completed: { label: "Completed", className: "border-forest bg-forest text-cream" },
  failed: { label: "Failed", className: "border-vermilion text-vermilion" },
};

export function isActiveStatus(status: string) {
  return status !== "completed" && status !== "failed";
}

export default function StatusBadge({ status }: { status: string }) {
  const s = STYLES[status] ?? STYLES.queued;
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${s.className}`}
    >
      {isActiveStatus(status) && <span className="pulse-dot h-1.5 w-1.5 bg-current" />}
      {status === "completed" && <span aria-hidden>✓</span>}
      {status === "failed" && <span aria-hidden>✕</span>}
      {s.label}
    </span>
  );
}
