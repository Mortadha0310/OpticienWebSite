/**
 * Line drawings of the four workshop stations, in one stroke weight.
 * Exam: acuity chart. Workshop: frame and screwdriver. Rare brands: a frame on
 * its display stand. Advice: a face trying a frame.
 */
const common = {
  viewBox: "0 0 64 64",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function ExamDrawing({ className }: { className?: string }) {
  return (
    <svg {...common} className={className}>
      <rect x="14" y="6" width="36" height="52" />
      <path d="M27 14h10M24 22h4m4 0h4m4 0h1" />
      <path d="M22 30h3m3 0h3m3 0h3m3 0h3" />
      <path d="M22 37h2m3 0h2m3 0h2m3 0h2m3 0h2" />
      <path d="M22 43.5h1.5m2.5 0h1.5m2.5 0h1.5m2.5 0h1.5m2.5 0h1.5m2.5 0h1.5" />
      <path d="M20 51h24" strokeDasharray="1.5 2.5" />
    </svg>
  );
}

export function WorkshopDrawing({ className }: { className?: string }) {
  return (
    <svg {...common} className={className}>
      <rect x="5" y="30" width="20" height="14" rx="6" />
      <rect x="31" y="30" width="20" height="14" rx="6" />
      <path d="M25 35c2-2 4-2 6 0M5 34l-1-3M51 34l8-4" />
      <path d="m36 9 14 14" />
      <path d="m48 21 6 6-4 4-6-6z" />
      <path d="m33 6 3 3" />
    </svg>
  );
}

export function RareDrawing({ className }: { className?: string }) {
  return (
    <svg {...common} className={className}>
      <path d="M10 52h44M18 52l6-18h16l6 18" />
      <path d="M24 34V30M40 34v-4" />
      <circle cx="23" cy="22" r="8" />
      <circle cx="41" cy="22" r="8" />
      <path d="M31 21c.7-1.2 1.3-1.2 2 0M15 20l-4-2M49 20l4-2" />
    </svg>
  );
}

export function AdviceDrawing({ className }: { className?: string }) {
  return (
    <svg {...common} className={className}>
      <path d="M20 56c0-7 5-11 12-11s12 4 12 11" />
      <path d="M32 45c-8 0-13-7-13-17S24 9 32 9s13 9 13 19-5 17-13 17Z" />
      <rect x="18" y="24" width="12" height="8" rx="3" />
      <rect x="34" y="24" width="12" height="8" rx="3" />
      <path d="M30 27c1.2-1 2.8-1 4 0" />
      <path d="M28 38c2.5 1.6 5.5 1.6 8 0" />
    </svg>
  );
}

export const STATION_DRAWINGS = [ExamDrawing, WorkshopDrawing, RareDrawing, AdviceDrawing];
