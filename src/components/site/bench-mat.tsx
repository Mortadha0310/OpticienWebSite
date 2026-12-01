/**
 * The printed face of a self-healing cutting mat, drawn in SVG at 1 unit = 1 px
 * (one mat "centimetre" = 40 px): fine grid, stronger 5-unit lines, numbered
 * rules along the top and left edges, and 45° / 60° angle guides from the
 * top-left corner. Drawn 1:1 (no scaling), clipped by the section.
 */
const UNIT = 40;
const COLS = 60; // up to 2400 px wide
const ROWS = 30; // up to 1200 px tall

export function BenchMat({ className, id = "mat" }: { className?: string; id?: string }) {
  const W = UNIT * COLS;
  const H = UNIT * ROWS;
  const ticks = [];
  for (let i = 1; i < COLS; i++) {
    const x = i * UNIT;
    ticks.push(<line key={`tx${i}`} x1={x} y1={0} x2={x} y2={i % 5 === 0 ? 14 : 8} />);
    if (i % 2 === 0) ticks.push(<text key={`nx${i}`} x={x + 3} y={24}>{i}</text>);
  }
  for (let j = 1; j < ROWS; j++) {
    const y = j * UNIT;
    ticks.push(<line key={`ty${j}`} x1={0} y1={y} x2={j % 5 === 0 ? 14 : 8} y2={y} />);
    if (j % 2 === 0) ticks.push(<text key={`ny${j}`} x={18} y={y + 3.5}>{j}</text>);
  }
  return (
    <svg
      aria-hidden
      focusable="false"
      className={className ?? "pointer-events-none absolute inset-0 -z-10 h-full w-full"}
      width="100%"
      height="100%"
    >
      <defs>
        <pattern id={`${id}-fine`} width={UNIT} height={UNIT} patternUnits="userSpaceOnUse">
          <path d={`M ${UNIT} 0 L 0 0 0 ${UNIT}`} fill="none" stroke="var(--bench-line)" strokeWidth="1" />
        </pattern>
        <pattern id={`${id}-major`} width={UNIT * 5} height={UNIT * 5} patternUnits="userSpaceOnUse">
          <path d={`M ${UNIT * 5} 0 L 0 0 0 ${UNIT * 5}`} fill="none" stroke="var(--bench-line-strong)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}-fine)`} />
      <rect width={W} height={H} fill={`url(#${id}-major)`} />
      {/* Angle guides from the top-left corner */}
      <g stroke="var(--bench-line-strong)" strokeWidth="1" fill="none" strokeDasharray="6 6">
        <line x1={0} y1={0} x2={H} y2={H} />
        <line x1={0} y1={0} x2={Math.round(H * Math.tan(Math.PI / 6))} y2={H} />
      </g>
      <g fill="var(--on-bench-muted)" fillOpacity="0.55" fontFamily="var(--font-mono)" fontSize="9" stroke="var(--on-bench-muted)" strokeOpacity="0.5">
        {ticks}
      </g>
      <g fill="var(--on-bench-muted)" fillOpacity="0.45" fontFamily="var(--font-mono)" fontSize="9">
        <text x={UNIT * 7 + 8} y={UNIT * 7 - 4}>45°</text>
        <text x={Math.round(UNIT * 7 * Math.tan(Math.PI / 6)) + 8} y={UNIT * 7}>60°</text>
      </g>
    </svg>
  );
}
