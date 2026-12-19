/** Brand mark: a soft lime tile with a check, lit from the top. */
export default function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <span
      className="inline-grid shrink-0 place-items-center text-primary-foreground"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        background: "linear-gradient(140deg, #f1fcc6, #d6f57a 45%, #a7c84a)",
        boxShadow: "0 4px 14px rgb(214 245 122 / 0.3), inset 0 1px 0 rgb(255 255 255 / 0.5)",
      }}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" width={size * 0.55} height={size * 0.55} fill="none" stroke="currentColor" strokeWidth={2.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  );
}
