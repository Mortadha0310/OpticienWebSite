/**
 * A photographed model to try frames on without a camera or a photo of your
 * own. Each portrait is a studio headshot re-framed so its pupils sit exactly
 * on MANNEQUIN_EYES (in a 400 x 480 box), so frames land on the eyes with no
 * detection. Shipped at 2x (800 x 960) in /public/mannequin.
 */
export const MANNEQUIN = { width: 400, height: 480 } as const;
export const MANNEQUIN_EYES = {
  left: { x: 158, y: 226 },
  right: { x: 242, y: 226 },
} as const;

export type MannequinModel = "femme" | "homme";
export const MANNEQUIN_MODELS: { id: MannequinModel; label: string }[] = [
  { id: "femme", label: "Femme" },
  { id: "homme", label: "Homme" },
];
export const mannequinSrc = (model: MannequinModel) =>
  `/mannequin/${model}.jpg`;

export function Mannequin({
  model = "femme",
  className,
  priority = false,
}: {
  model?: MannequinModel;
  className?: string;
  priority?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- fixed-size local asset aligned to the eye grid; next/image would add nothing
    <img
      src={mannequinSrc(model)}
      alt=""
      width={800}
      height={960}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      draggable={false}
      className={className}
      style={{ objectFit: "cover" }}
    />
  );
}
