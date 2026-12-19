/** Numbered section heading: "01 — LABEL" rule, then a title and a short note. */
export default function SectionHead({
  index,
  label,
  title,
  note,
  invert = false,
}: {
  index: string;
  label: string;
  title: React.ReactNode;
  note?: React.ReactNode;
  invert?: boolean;
}) {
  const ink = invert ? "text-cream" : "text-ink";
  const sub = invert ? "text-[#A39D92]" : "text-slate-ink";
  const rule = invert ? "border-[#2F2D29]" : "border-rule-strong";
  return (
    <div className={`border-t ${rule} pt-4`}>
      <div className={`flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.14em] ${sub}`}>
        <span>
          <span className="text-vermilion">{index}</span> — {label}
        </span>
        <span className="hidden sm:inline">AI Testing Agent / Rev 1.0</span>
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-12 md:items-end">
        <h2 className={`text-[clamp(2rem,4.6vw,3.6rem)] font-medium leading-[0.98] tracking-[-0.035em] md:col-span-7 ${ink}`}>
          {title}
        </h2>
        {note && <p className={`max-w-md text-[15px] leading-relaxed md:col-span-5 md:justify-self-end ${sub}`}>{note}</p>}
      </div>
    </div>
  );
}
