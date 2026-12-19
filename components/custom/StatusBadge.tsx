const STYLES: Record<string, { label: string; className: string }> = {
  queued: { label: "Queued", className: "border-border bg-muted text-muted-foreground" },
  analyzing: { label: "Analyzing repo", className: "border-brand/30 bg-brand/10 text-brand" },
  generating: { label: "Writing tests", className: "border-brand/30 bg-brand/10 text-brand" },
  reviewing: { label: "Reviewing tests", className: "border-brand/30 bg-brand/10 text-brand" },
  opening_pr: { label: "Opening PR", className: "border-brand/30 bg-brand/10 text-brand" },
  completed: { label: "Completed", className: "border-brand bg-brand text-primary-foreground" },
  failed: { label: "Failed", className: "border-destructive/40 bg-destructive/10 text-destructive" },
};

export function isActiveStatus(status: string) {
  return status !== "completed" && status !== "failed";
}

export default function StatusBadge({ status }: { status: string }) {
  const s = STYLES[status] ?? STYLES.queued;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${s.className}`}>
      {isActiveStatus(status) && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
      {status === "completed" && <span aria-hidden>✓</span>}
      {status === "failed" && <span aria-hidden>✕</span>}
      {s.label}
    </span>
  );
}
