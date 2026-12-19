/** The product name set in the brand face. No icon. */
export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-brand text-[19px] font-bold leading-none tracking-[-0.035em] text-foreground ${className}`}
      style={{ fontStretch: "95%" }}
    >
      AI Testing <span className="text-brand">Agent</span>
    </span>
  );
}
