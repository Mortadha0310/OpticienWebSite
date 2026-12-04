import { colorSwatch } from "@/features/catalog/colors";
import { normalizeSearch } from "@/lib/utils";

/** Frame shapes the renderer can draw. */
export type FrameShape =
  | "ronde"
  | "ovale"
  | "rectangulaire"
  | "carree"
  | "panto"
  | "papillon"
  | "oeil-de-chat"
  | "pilote"
  | "masque"
  | "hexagonale";

export interface FrameSpec {
  shape: FrameShape;
  color: string;
  /** Thick acetate rims or fine metal wire. */
  finish: "acetate" | "metal";
  sun: boolean;
}

/** Data the try-on needs about a product (sent to the browser). */
export interface TryOnFrame {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  price: number;
  image: string | null;
  tryonImage: string | null;
  code: string | null;
  spec: FrameSpec;
  shapeLabel: string;
  /** Who the frame is made for, to pick the matching model in the hero. */
  gender: "homme" | "femme" | "unisexe" | "enfant" | null;
}

const SHAPE_ALIASES: [RegExp, FrameShape][] = [
  [/rond/, "ronde"],
  [/oval/, "ovale"],
  [/rect/, "rectangulaire"],
  [/carr/, "carree"],
  [/panto/, "panto"],
  [/papillon|butterfly/, "papillon"],
  [/chat|cat/, "oeil-de-chat"],
  [/pilot|aviat/, "pilote"],
  [/masque|mask|shield/, "masque"],
  [/hexa|geometr|octo/, "hexagonale"],
];

export function normalizeShape(raw: string | null | undefined): FrameShape {
  const s = normalizeSearch(raw ?? "");
  for (const [re, shape] of SHAPE_ALIASES) if (re.test(s)) return shape;
  return "rectangulaire";
}

export const SHAPE_LABELS: Record<FrameShape, string> = {
  ronde: "Ronde",
  ovale: "Ovale",
  rectangulaire: "Rectangulaire",
  carree: "Carrée",
  panto: "Panto",
  papillon: "Papillon",
  "oeil-de-chat": "Œil de chat",
  pilote: "Pilote",
  masque: "Masque",
  hexagonale: "Géométrique",
};

export function specFromProduct(p: {
  frame_shape: string | null;
  frame_color: string | null;
  frame_material: string | null;
  lens_type: string | null;
  category_slug: string | null;
  variant_hex: string | null;
}): FrameSpec {
  const material = normalizeSearch(p.frame_material ?? "");
  const lens = normalizeSearch(p.lens_type ?? "");
  const sun =
    /soleil/.test(p.category_slug ?? "") ||
    /solaire|polaris|miroir|teint/.test(lens);
  const color =
    p.variant_hex ||
    (p.frame_color ? colorSwatch(p.frame_color) : null) ||
    "#1c1c1c";
  return {
    shape: normalizeShape(p.frame_shape),
    color,
    finish: /metal|titan|acier|or\b/.test(material) ? "metal" : "acetate",
    sun,
  };
}

/* ---------------------------------------------------------------------------
   Face shapes: indicative advice (to be confirmed with the optician).
--------------------------------------------------------------------------- */
export type FaceShape = "ovale" | "rond" | "carre" | "allonge" | "coeur";

export const FACE_SHAPES: {
  id: FaceShape;
  label: string;
  advice: string;
  suits: FrameShape[];
}[] = [
  {
    id: "ovale",
    label: "Ovale",
    advice:
      "Proportions équilibrées : la plupart des formes vous vont, des rondes aux rectangulaires.",
    suits: ["rectangulaire", "panto", "papillon", "pilote", "ronde", "carree"],
  },
  {
    id: "rond",
    label: "Rond",
    advice:
      "Des lignes droites et anguleuses structurent le visage et l’allongent.",
    suits: [
      "rectangulaire",
      "carree",
      "hexagonale",
      "papillon",
      "oeil-de-chat",
    ],
  },
  {
    id: "carre",
    label: "Carré",
    advice:
      "Des courbes adoucissent une mâchoire marquée : privilégiez les formes rondes et ovales.",
    suits: ["ronde", "ovale", "panto", "pilote"],
  },
  {
    id: "allonge",
    label: "Allongé",
    advice:
      "Des montures hautes et assez larges rééquilibrent la longueur du visage.",
    suits: ["carree", "papillon", "pilote", "ronde", "masque"],
  },
  {
    id: "coeur",
    label: "Cœur",
    advice:
      "Front plus large que le menton : des formes légères en bas, arrondies ou pilote, équilibrent.",
    suits: ["pilote", "ronde", "ovale", "panto"],
  },
];
