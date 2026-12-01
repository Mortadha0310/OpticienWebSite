"use client";

import * as React from "react";
import { formatDate } from "@/lib/utils";

interface Point {
  day: string;
  pageViews: number;
  productViews: number;
  contacts: number;
}

const SERIES = [
  { key: "pageViews", label: "Pages vues", color: "var(--ink)" },
  { key: "productViews", label: "Fiches produits", color: "var(--accent)" },
  { key: "contacts", label: "Contacts", color: "var(--success)" },
] as const;

/** Grouped bar chart built with plain SVG (no chart dependency). */
export function ActivityChart({ data }: { data: Point[] }) {
  const [hover, setHover] = React.useState<number | null>(null);
  const max = Math.max(1, ...data.flatMap((d) => [d.pageViews, d.productViews, d.contacts]));
  const total = (k: (typeof SERIES)[number]["key"]) => data.reduce((s, d) => s + d[k], 0);
  const W = 700;
  const H = 220;
  const pad = 24;
  const slot = (W - pad) / Math.max(1, data.length);
  const bar = Math.min(10, (slot - 6) / 3);
  const active = hover != null ? data[hover] : null;

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-x-8 gap-y-3">
        {SERIES.map((s) => (
          <div key={s.key}>
            <p className="flex items-center gap-2 text-xs text-stone">
              <span className="size-2" style={{ background: s.color }} /> {s.label}
            </p>
            <p className="mt-1 font-display text-3xl tabular-nums">{active ? active[s.key] : total(s.key)}</p>
          </div>
        ))}
        <p className="ms-auto self-end text-xs text-stone">{active ? formatDate(active.day, { weekday: "long", day: "numeric", month: "long" }) : "Total sur la période"}</p>
      </div>
      <svg viewBox={`0 0 ${W} ${H + 22}`} className="w-full" role="img" aria-label="Activité quotidienne" onMouseLeave={() => setHover(null)}>
        {[0.25, 0.5, 0.75, 1].map((r) => (
          <line key={r} x1={pad} x2={W} y1={H - H * r * 0.92} y2={H - H * r * 0.92} stroke="var(--line)" strokeWidth="1" />
        ))}
        <text x={0} y={H - H * 0.92 + 4} fontSize="10" fill="var(--stone)">
          {max}
        </text>
        {data.map((d, i) => {
          const x = pad + i * slot + (slot - bar * 3) / 2;
          return (
            <g key={d.day} onMouseEnter={() => setHover(i)}>
              <rect x={pad + i * slot} y={0} width={slot} height={H} fill={hover === i ? "var(--sand)" : "transparent"} />
              {SERIES.map((s, j) => {
                const h = (d[s.key] / max) * H * 0.92;
                return <rect key={s.key} x={x + j * bar} y={H - h} width={bar - 1} height={Math.max(h, d[s.key] ? 2 : 0)} fill={s.color} />;
              })}
              {i % 2 === 0 ? (
                <text x={pad + i * slot + slot / 2} y={H + 16} fontSize="10" textAnchor="middle" fill="var(--stone)">
                  {formatDate(d.day, { day: "2-digit", month: "2-digit" })}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
