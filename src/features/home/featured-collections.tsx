import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { ImageReveal, Reveal } from "@/components/site/motion";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";
import type { Collection } from "@/types/models";
import type { FeaturedCollectionsContent } from "@/lib/validation/homepage";

// One large plate and two beside it, then the rest share the row evenly:
// the drawers of a display cabinet, never a hole at the end.
const SPAN: Record<number, string> = { 1: "md:col-span-12", 2: "md:col-span-6", 3: "md:col-span-4", 4: "md:col-span-3", 5: "md:col-span-4" };

function layoutFor(i: number, count: number) {
  if (count >= 3 && i === 0) return { wrap: "md:col-span-7 md:row-span-2", ratio: "aspect-[4/5] md:aspect-auto md:h-full md:min-h-[560px]" };
  if (count >= 3 && i < 3) return { wrap: "md:col-span-5", ratio: "aspect-[16/10]" };
  const rest = count >= 3 ? count - 3 : count;
  // Two plates under the first row keep its 7 / 5 column line.
  if (count === 5) return { wrap: i === 3 ? "md:col-span-7" : "md:col-span-5", ratio: "aspect-[16/9] md:aspect-auto md:h-[320px]" };
  return { wrap: SPAN[Math.min(rest, 5)] ?? "md:col-span-4", ratio: rest <= 2 ? "aspect-[16/9]" : "aspect-[4/5]" };
}

export function FeaturedCollections({
  content,
  collections,
  counts,
}: {
  content: FeaturedCollectionsContent;
  collections: Collection[];
  counts: Record<string, number>;
}) {
  const selected = content.items.length
    ? content.items.map((i) => collections.find((c) => c.id === i.collection_id)).filter((c): c is Collection => !!c)
    : collections.filter((c) => c.is_featured);
  const items = (selected.length ? selected : collections).slice(0, 8);
  if (!items.length) return null;

  return (
    <section className="py-20 md:py-28" aria-label={content.title || "Collections"}>
      <div className="container-x">
        <SectionHeading title={content.title || "Collections"} link={{ href: "/collections", label: "Toutes les collections" }} />
        <ul className="mt-12 grid gap-4 md:mt-16 md:grid-cols-12 md:gap-5">
          {items.map((collection, i) => {
            const layout = layoutFor(i, items.length);
            const count = counts[collection.id] ?? 0;
            return (
              <Reveal as="li" key={collection.id} delay={(i % 3) * 0.06} y={16} className={cn("group", layout.wrap)}>
                <Link href={`/collections/${collection.slug}`} className="relative flex h-full flex-col rounded-3xl bg-white p-2 transition-shadow duration-500 hover:shadow-[0_24px_44px_-30px_rgb(15_18_22/0.4)]">
                  <ImageReveal className={cn("relative overflow-hidden rounded-[18px] bg-sand", layout.ratio)}>
                    <SmartImage
                      src={collection.image_url}
                      alt=""
                      fill
                      sizes={i === 0 ? "(min-width:768px) 56vw, 100vw" : "(min-width:768px) 40vw, 100vw"}
                      className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
                    />
                  </ImageReveal>
                  <span className="flex items-center justify-between gap-4 px-3 pb-2 pt-4 md:px-4">
                    <span>
                      <span className="display-sm block">{collection.name}</span>
                      <span className="mt-1 block text-sm text-stone">
                        <span className="figure text-ink">{count}</span> {count > 1 ? "montures" : "monture"}
                      </span>
                    </span>
                    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-white">
                      <ArrowUpRight className="size-4" strokeWidth={1.75} />
                    </span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
