/** Swatch colours for common frame colour names (falls back to a neutral swatch). */
const SWATCHES: Record<string, string> = {
  noir: "#151515",
  "noir mat": "#1c1c1c",
  blanc: "#f4f2ee",
  ecaille: "#6b4226",
  havane: "#8a5a35",
  miel: "#c68e3f",
  dore: "#c2a36b",
  or: "#c2a36b",
  "or rose": "#c99a86",
  argent: "#b8b8b8",
  gris: "#8c8c8c",
  "gris fonce": "#4a4a4a",
  gunmetal: "#53565a",
  bleu: "#2b4c7e",
  "bleu marine": "#1f2b44",
  marine: "#1f2b44",
  vert: "#2f4a3a",
  kaki: "#6b6b47",
  rouge: "#9a2a2a",
  bordeaux: "#5a1f2b",
  rose: "#d8a7a7",
  violet: "#5b3f6b",
  marron: "#5a3a22",
  brun: "#5a3a22",
  beige: "#d9c7a7",
  cristal: "#dcd8d0",
  transparent: "#e9e6e0",
};

export function colorSwatch(name: string) {
  const key = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
  return SWATCHES[key] ?? null;
}
