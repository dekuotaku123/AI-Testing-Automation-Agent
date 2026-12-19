import LogoMark from "./LogoMark";

/** Logo mark + name, shared by the site and app headers. */
export default function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={26} />
      <span
        className={`font-sans text-[15.5px] font-semibold leading-none tracking-[-0.025em] text-foreground ${
          compact ? "hidden sm:inline" : ""
        }`}
      >
        AI Testing Agent
      </span>
    </span>
  );
}
