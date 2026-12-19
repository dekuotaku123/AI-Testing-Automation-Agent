/**
 * Brand mark: a coverage ring that is almost closed, around a solid dot.
 * The same ring shows coverage inside the product.
 */
export default function LogoMark({ size = 26 }: { size?: number }) {
  const r = 9.25;
  const c = 2 * Math.PI * r;
  const covered = 0.8; // ring is 80% drawn; the gap sits at the top right
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden className="shrink-0">
      <circle cx="13" cy="13" r={r} fill="none" stroke="rgb(214 245 122 / 0.16)" strokeWidth="3.5" />
      <circle
        cx="13"
        cy="13"
        r={r}
        fill="none"
        stroke="#d6f57a"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray={`${covered * c} ${c}`}
        transform="rotate(-50 13 13)"
      />
      <circle cx="13" cy="13" r="3.1" fill="#d6f57a" />
    </svg>
  );
}
