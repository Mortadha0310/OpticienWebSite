import type { FrameShape, FrameSpec } from "./frame-spec";

/**
 * Front view of a frame drawn from its catalogue data.
 * Geometry contract (used by the try-on): viewBox 0 0 320 120, lens centres at
 * (95, 58) and (225, 58) — 130 units apart, the pupil distance.
 */
/**
 * Lens centres are a little wider apart than the pupils on a real fitting
 * (lens + bridge ≈ 68 mm against a 63 mm pupil distance).
 */
export const FRAME_FIT = 68 / 63;

export const FRAME_VIEWBOX = {
  width: 320,
  height: 120,
  leftX: 95,
  rightX: 225,
  eyeY: 58,
} as const;

/** Path of the viewer-left lens, centred on (0,0), outer edge towards -x. */
function lensPath(shape: FrameShape): string {
  switch (shape) {
    case "ronde":
      return "M -38 0 A 38 38 0 1 0 38 0 A 38 38 0 1 0 -38 0 Z";
    case "ovale":
      return "M -50 0 C -50 -26 -24 -32 0 -32 C 24 -32 50 -26 50 0 C 50 24 26 31 0 31 C -26 31 -50 24 -50 0 Z";
    case "carree":
      return "M -46 -22 Q -46 -38 -30 -38 L 30 -38 Q 46 -38 46 -22 L 46 22 Q 46 38 30 38 L -30 38 Q -46 38 -46 22 Z";
    case "panto":
      return "M -46 -18 Q -46 -32 -32 -32 L 32 -32 Q 46 -32 46 -18 C 46 16 28 34 0 34 C -28 34 -46 16 -46 -18 Z";
    case "papillon":
      return "M -58 -26 Q -54 -38 -38 -37 L 30 -33 Q 46 -32 46 -16 C 46 14 30 32 6 32 C -28 32 -54 14 -58 -26 Z";
    case "oeil-de-chat":
      return "M -58 -38 C -42 -32 -12 -30 28 -30 Q 46 -30 46 -12 C 46 14 30 30 4 30 C -26 30 -44 12 -50 -8 C -53 -18 -57 -28 -58 -38 Z";
    case "pilote":
      return "M -50 -26 Q -48 -36 -30 -36 L 34 -34 Q 48 -33 46 -16 C 43 10 28 38 -2 38 C -32 38 -52 12 -50 -26 Z";
    case "hexagonale":
      return "M -46 -10 L -26 -34 L 26 -34 L 46 -10 L 38 24 L 18 34 L -18 34 L -38 24 Z";
    case "masque":
    case "rectangulaire":
    default:
      return "M -52 -16 Q -52 -30 -38 -30 L 38 -30 Q 52 -30 52 -16 L 52 14 Q 52 28 38 28 L -38 28 Q -52 28 -52 14 Z";
  }
}

/** Single shield lens across both eyes (masque). */
const SHIELD =
  "M 40 30 Q 44 20 60 19 L 260 19 Q 276 20 280 30 L 284 62 C 286 88 266 100 238 100 C 206 100 186 84 172 72 Q 160 64 148 72 C 134 84 114 100 82 100 C 54 100 34 88 36 62 Z";

function shade(hex: string, amount: number) {
  const n = Number.parseInt(hex.replace("#", ""), 16);
  if (Number.isNaN(n)) return hex;
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (n & 255) + amount));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function luminance(hex: string) {
  const n = Number.parseInt(hex.replace("#", ""), 16);
  if (Number.isNaN(n)) return 0;
  return (
    (0.2126 * ((n >> 16) & 255) +
      0.7152 * ((n >> 8) & 255) +
      0.0722 * (n & 255)) /
    255
  );
}

export function FrameArt({
  spec,
  className,
  title,
  id = "f",
}: {
  spec: FrameSpec;
  className?: string;
  title?: string;
  /** Unique prefix for gradient ids when several frames share a page. */
  id?: string;
}) {
  const { leftX, rightX, eyeY } = FRAME_VIEWBOX;
  const stroke = spec.finish === "metal" ? 3.4 : 8;
  const rim = spec.color;
  const rimLight = shade(rim, spec.finish === "metal" ? 70 : 38);
  // Pale rims (silver, crystal) get a fine dark edge so they read on light grounds.
  const pale = luminance(rim) > 0.62;
  const lensFill = spec.sun ? `url(#${id}-sun)` : `url(#${id}-clear)`;
  const lens = lensPath(spec.shape);
  const mirrored = `translate(${rightX} ${eyeY}) scale(-1 1)`;
  const left = `translate(${leftX} ${eyeY})`;

  return (
    <svg
      viewBox="0 0 320 120"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={
        pale
          ? {
              filter: `drop-shadow(0 0 0.6px ${shade(rim, -110)}) drop-shadow(0 0 0.4px ${shade(rim, -110)})`,
            }
          : undefined
      }
    >
      <defs>
        <linearGradient id={`${id}-clear`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="1" stopColor="#dfe6ff" stopOpacity="0.14" />
        </linearGradient>
        <linearGradient id={`${id}-sun`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141414" stopOpacity="0.86" />
          <stop offset="1" stopColor="#3a3a3a" stopOpacity="0.62" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={rimLight} />
          <stop offset="0.55" stopColor={rim} />
          <stop offset="1" stopColor={shade(rim, -18)} />
        </linearGradient>
      </defs>

      {/* Temples, seen end-on behind the front */}
      <g
        stroke={`url(#${id}-rim)`}
        strokeWidth={stroke * 0.8}
        strokeLinecap="round"
        fill="none"
      >
        <path
          d={`M ${spec.shape === "masque" ? 38 : leftX - 50} ${eyeY - 18} L 6 ${eyeY - 24}`}
        />
        <path
          d={`M ${spec.shape === "masque" ? 282 : rightX + 50} ${eyeY - 18} L 314 ${eyeY - 24}`}
        />
      </g>

      {spec.shape === "masque" ? (
        <g>
          <path
            d={SHIELD}
            fill={lensFill}
            stroke={`url(#${id}-rim)`}
            strokeWidth={stroke * 0.7}
            strokeLinejoin="round"
          />
          <path
            d="M 60 30 Q 110 26 150 34"
            stroke="#ffffff"
            strokeOpacity="0.35"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g>
          {/* Lenses */}
          <path d={lens} transform={left} fill={lensFill} />
          <path d={lens} transform={mirrored} fill={lensFill} />
          {/* Reflection */}
          <path
            d="M -30 -18 Q -12 -26 8 -24"
            transform={left}
            stroke="#ffffff"
            strokeOpacity={spec.sun ? 0.35 : 0.55}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M -30 -18 Q -12 -26 8 -24"
            transform={mirrored}
            stroke="#ffffff"
            strokeOpacity={spec.sun ? 0.25 : 0.4}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          {/* Rims */}
          <path
            d={lens}
            transform={left}
            fill="none"
            stroke={`url(#${id}-rim)`}
            strokeWidth={stroke}
            strokeLinejoin="round"
          />
          <path
            d={lens}
            transform={mirrored}
            fill="none"
            stroke={`url(#${id}-rim)`}
            strokeWidth={stroke}
            strokeLinejoin="round"
          />
          {/* Bridge (double bar for aviators) */}
          <path
            d={`M ${leftX + 40} ${eyeY - 14} Q 160 ${eyeY - 30} ${rightX - 40} ${eyeY - 14}`}
            stroke={`url(#${id}-rim)`}
            strokeWidth={stroke * 0.85}
            fill="none"
            strokeLinecap="round"
          />
          {spec.shape === "pilote" ? (
            <path
              d={`M ${leftX + 44} ${eyeY - 33} L ${rightX - 44} ${eyeY - 33}`}
              stroke={`url(#${id}-rim)`}
              strokeWidth={stroke * 0.7}
              strokeLinecap="round"
            />
          ) : null}
          {/* Nose pads on metal frames */}
          {spec.finish === "metal" ? (
            <g fill="#ffffff" fillOpacity="0.55" stroke={rim} strokeWidth="1">
              <ellipse cx={leftX + 38} cy={eyeY + 6} rx="4" ry="6" />
              <ellipse cx={rightX - 38} cy={eyeY + 6} rx="4" ry="6" />
            </g>
          ) : null}
        </g>
      )}
    </svg>
  );
}
