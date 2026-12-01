import { t } from "@/i18n";

/** Technical line drawing of a frame with its measurements (in millimetres). */
export function FrameDiagram({
  frameWidth,
  lensWidth,
  bridgeWidth,
  templeLength,
}: {
  frameWidth: number | null;
  lensWidth: number | null;
  bridgeWidth: number | null;
  templeLength: number | null;
}) {
  const rows = [
    { key: "A", label: t.product.lensWidth, value: lensWidth },
    { key: "B", label: t.product.bridgeWidth, value: bridgeWidth },
    { key: "C", label: t.product.templeLength, value: templeLength },
    { key: "D", label: t.product.frameWidth, value: frameWidth },
  ].filter((r) => r.value != null);

  return (
    <div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-center">
      <svg viewBox="0 0 320 120" className="w-full text-ink" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden>
        <rect x="20" y="34" width="118" height="62" rx="26" />
        <rect x="182" y="34" width="118" height="62" rx="26" />
        <path d="M138 52c10-10 34-10 44 0" />
        <path d="M20 46 4 38M300 46l16-8" />
        {/* A: lens width */}
        <path d="M20 108h118" strokeDasharray="2 3" />
        <text x="79" y="119" fontSize="9" textAnchor="middle" fill="currentColor" stroke="none">A</text>
        {/* B: bridge */}
        <path d="M138 26h44" strokeDasharray="2 3" />
        <text x="160" y="20" fontSize="9" textAnchor="middle" fill="currentColor" stroke="none">B</text>
        {/* D: total width */}
        <path d="M4 10h312" strokeDasharray="2 3" />
        <text x="160" y="7" fontSize="9" textAnchor="middle" fill="currentColor" stroke="none">D</text>
      </svg>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-1">
        {rows.map((r) => (
          <div key={r.key} className="flex items-baseline gap-3">
            <dt className="flex items-baseline gap-2 text-stone">
              <span className="font-display text-lg italic text-accent">{r.key}</span>
              {r.label}
            </dt>
            <dd className="ms-auto tabular-nums">{r.value} mm</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
