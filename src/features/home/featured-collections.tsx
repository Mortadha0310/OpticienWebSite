import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { ImageReveal, Reveal } from "@/components/site/motion";
import { SmartImage } from "@/components/ui/smart-image";
import { cn, pad } from "@/lib/utils";
import type { Collection } from "@/types/models";
import type { FeaturedCollectionsContent } from "@/lib/validation/homepage";

// Asymmetric editorial grid: each slot has its own span, ratio and offset.
const LAYOUT = [
  { wrap: "md:col-span-7 md:row-span-2", ratio: "aspect-[4/5] md:aspect-auto md:h-full md:min-h-[720px]" },
  { wrap: "md:col-span-5", ratio: "aspect-[5/4]" },
  { wrap: "md:col-span-5", ratio: "aspect-[5/4]" },
  { wrap: "md:col-span-4 md:mt-16", ratio: "aspect-[3/4]" },
  { wrap: "md:col-span-4", ratio: "aspect-[3/4]" },
  { wrap: "md:col-span-4 md:mt-28", ratio: "aspect-[3/4]" },
  { wrap: "md:col-span-6", ratio: "aspect-[4/3]" },
  { wrap: "md:col-span-6 md:mt-16", ratio: "aspect-[4/3]" },
];

export function FeaturedCollections({
  content,
  collections,
  index,
}: {
  content: FeaturedCollectionsContent;
  collections: Collection[];
  index: string;
}) {
  const selected = content.items.length
    ? content.items.map((i) => collections.find((c) => c.id === i.collection_id)).filter((c): c is Collection => !!c)
    : collections.filter((c) => c.is_featured);
  const items = (selected.length ? selected : collections).slice(0, 8);
  if (!items.length) return null;

  return (
    <section className="container-x py-24 md:py-36" aria-labelledby="featured-collections">
      <SectionHeading
        index={index}
        eyebrow={content.eyebrow}
        title={content.title || "Collections"}
        link={{ href: "/collections", label: "Toutes les collections" }}
      />
      <div id="featured-collections" className="mt-14 grid gap-x-6 gap-y-12 md:mt-20 md:grid-cols-12 md:gap-x-8">
        {items.map((collection, i) => {
          const layout = LAYOUT[i % LAYOUT.length]!;
          return (
            <Reveal key={collection.id} delay={(i % 3) * 0.08} className={cn("group", layout.wrap)}>
              <Link href={`/collections/${collection.slug}`} className="flex h-full flex-col">
                <ImageReveal className={cn("relative bg-sand", layout.ratio)} delay={(i % 3) * 0.08}>
                  <SmartImage
                    src={collection.image_url}
                    alt={collection.name}
                    fill
                    sizes={i === 0 ? "(min-width:768px) 58vw, 100vw" : "(min-width:768px) 40vw, 100vw"}
                    className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
                  />
                </ImageReveal>
                <div className="mt-5 flex items-start justify-between gap-4 border-t border-line pt-4">
                  <div>
                    <p className="label-xs text-stone">
                      {pad(i + 1)} {collection.eyebrow ? `— ${collection.eyebrow}` : ""}
                    </p>
                    <h3 className="mt-2 font-display text-3xl leading-none transition-[font-style] md:text-4xl group-hover:italic">
                      {collection.name}
                    </h3>
                  </div>
                  <span className="mt-1 grid size-10 shrink-0 place-items-center border border-line transition-colors duration-500 group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
                    <ArrowUpRight className="size-4" strokeWidth={1.4} />
                  </span>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
