import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";
import type { Brand } from "@/types/models";
import type { TryOnFrame } from "@/features/tryon/frame-spec";

/** Up to two front packshots per brand name, in catalogue order. */
export function brandPackshots(catalog: TryOnFrame[]) {
  const out: Record<string, string[]> = {};
  for (const f of catalog) {
    if (!f.brand || !f.image) continue;
    const list = (out[f.brand] ??= []);
    if (list.length < 2) list.push(f.image);
  }
  return out;
}

/**
 * The sentence that describes the house, without the demo disclaimer the seed
 * data carries ("Marque de démonstration — à remplacer."); the site-wide banner
 * already says the catalogue is fictional.
 */
export function brandLine(description: string | null | undefined) {
  if (!description) return null;
  const parts = description.split(/(?<=\.)\s+/).filter((p) => !/d[ée]monstration|à remplacer/i.test(p));
  return parts.join(" ").replace(/\.$/, "") || null;
}

/** A brand's compartment in the tray: two of its frames (second on hover), name, line, count. */
export function BrandCard({ brand, count, images, size = "md" }: { brand: Brand; count: number; images: string[]; size?: "md" | "lg" }) {
  const line = brandLine(brand.description);
  const sizes = size === "lg" ? "(min-width: 1024px) 31vw, (min-width: 640px) 45vw, 90vw" : "(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 90vw";
  return (
    <Link href={`/marques/${brand.slug}`} className="group flex h-full flex-col border border-line bg-white transition-colors duration-300 hover:border-ink/60">
      {images.length ? (
        <span className="relative block aspect-[3/2] overflow-hidden bg-sand">
          <SmartImage
            src={images[0]}
            alt=""
            fill
            sizes={sizes}
            className={cn(
              "object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]",
              images[1] && "group-hover:opacity-0",
            )}
          />
          {images[1] ? (
            <SmartImage
              src={images[1]}
              alt=""
              fill
              sizes={sizes}
              className="scale-[1.03] object-cover opacity-0 transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] group-hover:scale-100 group-hover:opacity-100"
            />
          ) : null}
        </span>
      ) : null}
      <span className={cn("flex flex-1 flex-col p-5", size === "lg" && "p-6")}>
        <span className="flex items-start justify-between gap-3">
          {brand.logo_url ? (
            <span className="relative block h-9 w-28">
              <SmartImage src={brand.logo_url} alt={brand.name} fill sizes="112px" className="object-contain object-left" />
            </span>
          ) : (
            <span className={size === "lg" ? "display-md" : "display-sm"}>{brand.name}</span>
          )}
          <ArrowUpRight
            className="mt-1 size-5 shrink-0 text-stone transition-[color,transform] duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
            strokeWidth={1.75}
          />
        </span>
        {line ? <span className="mt-2 line-clamp-2 max-w-[36ch] text-sm leading-snug text-stone">{line}</span> : null}
        <span className="mt-auto flex items-center gap-2 pt-5 text-sm text-stone">
          <span aria-hidden className="eyelet [--hole:var(--white)]" />
          <span>
            <span className="figure text-ink">{count}</span> {count > 1 ? "modèles" : "modèle"}
          </span>
        </span>
      </span>
    </Link>
  );
}
