const STYLES: Record<string, { label: string; className: string }> = {
  queued: { label: "Queued", className: "bg-gray-100 text-gray-700" },
  analyzing: { label: "Analyzing repo", className: "bg-amber-100 text-amber-800" },
  generating: { label: "Writing tests", className: "bg-amber-100 text-amber-800" },
  reviewing: { label: "Reviewing tests", className: "bg-amber-100 text-amber-800" },
  opening_pr: { label: "Opening PR", className: "bg-amber-100 text-amber-800" },
  completed: { label: "Completed", className: "bg-green-100 text-green-800" },
  failed: { label: "Failed", className: "bg-red-100 text-red-800" },
};

export function isActiveStatus(status: string) {
  return status !== "completed" && status !== "failed";
}

export default function StatusBadge({ status }: { status: string }) {
  const s = STYLES[status] ?? { label: status, className: "bg-gray-100 text-gray-700" };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.className}`}>
      {isActiveStatus(status) && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
      {s.label}
    </span>
  );
}
