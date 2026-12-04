import { cn } from "@/lib/utils";
import { FRAME_FIT, FRAME_VIEWBOX } from "./frame-art";
import {
  Mannequin,
  MANNEQUIN,
  MANNEQUIN_EYES,
  type MannequinModel,
} from "./mannequin";

/** Where a frame sits on the model portraits, in % of the 400 x 480 box. */
const IPD = MANNEQUIN_EYES.right.x - MANNEQUIN_EYES.left.x;
export const FRAME_ON_MODEL = {
  width:
    ((IPD / (FRAME_VIEWBOX.rightX - FRAME_VIEWBOX.leftX)) *
      FRAME_VIEWBOX.width *
      FRAME_FIT) /
    MANNEQUIN.width,
  x: (MANNEQUIN_EYES.left.x + MANNEQUIN_EYES.right.x) / 2 / MANNEQUIN.width,
  y: MANNEQUIN_EYES.left.y / MANNEQUIN.height,
};

/** CSS box that places a frame overlay (FRAME_VIEWBOX aspect) on the model's eyes. */
export const frameOnModelStyle: React.CSSProperties = {
  left: `${FRAME_ON_MODEL.x * 100}%`,
  top: `${FRAME_ON_MODEL.y * 100}%`,
  width: `${FRAME_ON_MODEL.width * 100}%`,
  aspectRatio: `${FRAME_VIEWBOX.width} / ${FRAME_VIEWBOX.height}`,
  transform: `translate(-50%, -${(FRAME_VIEWBOX.eyeY / FRAME_VIEWBOX.height) * 100}%)`,
  filter: "drop-shadow(0 5px 5px rgb(0 0 0 / 0.22))",
};

/** A small pinned print: the matching model wearing one frame's try-on cut-out. */
export function ModelWearing({
  tryonImage,
  model,
  className,
}: {
  tryonImage: string;
  model: MannequinModel;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative block bg-white p-1.5 shadow-[0_14px_22px_-14px_rgb(0_0_0/0.5),0_1px_3px_rgb(0_0_0/0.2)]",
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute start-1/2 top-0 z-10 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent-ink bg-accent"
      />
      <span
        className="relative block overflow-hidden bg-sand"
        style={{ aspectRatio: `${MANNEQUIN.width} / ${MANNEQUIN.height}` }}
      >
        <Mannequin model={model} className="absolute inset-0 h-full w-full" />
        <span className="absolute" style={frameOnModelStyle}>
          {/* eslint-disable-next-line @next/next/no-img-element -- transparent overlay asset */}
          <img
            src={tryonImage}
            alt=""
            className="h-full w-full object-contain"
          />
        </span>
      </span>
    </span>
  );
}
