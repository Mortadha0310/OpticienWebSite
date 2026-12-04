import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { ImageReveal, Reveal } from "@/components/site/motion";
import { SmartImage } from "@/components/ui/smart-image";
import { getCollections, getSiteSettings } from "@/lib/data/site";
import { getCollectionPicks } from "@/lib/data/tryon";
import { getProductCounts } from "@/lib/data/products";
import { cn, formatPrice } from "@/lib/utils";
import { t } from "@/i18n";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Nos sélections de montures : nouveautés, solaires, collections femme, homme et pièces d’exception.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const [collections, counts, picks, settings] = await Promise.all([
    getCollections(),
    getProductCounts(),
    getCollectionPicks(),
    getSiteSettings(),
  ]);
  return (
    <>
      <PageIntro
        eyebrow={t.nav.collections}
        title={"Nos\ncollections"}
        description="Des sélections composées en boutique, au fil des saisons et des envies."
        crumbs={[
          { label: t.nav.home, href: "/" },
          { label: t.nav.collections },
        ]}
      />
      <section className="container-x py-20 md:py-28">
        {collections.length === 0 ? (
          <p className="border border-line px-8 py-16 text-center text-stone">
            Les collections seront bientôt disponibles.
          </p>
        ) : (
          <ul className="space-y-20 md:space-y-28">
            {collections.map((c, i) => {
              const reverse = i % 2 === 1;
              const href = `/collections/${c.slug}`;
              const frames = picks[c.id]?.slice(0, 3) ?? [];
              return (
                <li
                  key={c.id}
                  className="grid items-center gap-8 md:grid-cols-12 md:gap-10"
                >
                  <Link
                    href={href}
                    tabIndex={-1}
                    aria-hidden
                    className={cn(
                      "group block md:col-span-7",
                      reverse && "md:order-2 md:col-start-6",
                    )}
                  >
                    <ImageReveal className="aspect-[4/3] bg-sand">
                      <SmartImage
                        src={c.image_url}
                        alt=""
                        fill
                        sizes="(min-width:768px) 58vw, 100vw"
                        className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-105"
                      />
                    </ImageReveal>
                  </Link>
                  <Reveal
                    className={cn(
                      "md:col-span-5",
                      reverse ? "md:order-1 md:col-start-1" : "md:col-start-8",
                    )}
                  >
                    <h2 className="display-lg">
                      <Link
                        href={href}
                        className="transition-colors hover:text-accent-ink"
                      >
                        {c.name}
                      </Link>
                    </h2>
                    {c.description ? (
                      <p className="mt-5 max-w-sm leading-relaxed text-stone">
                        {c.description}
                      </p>
                    ) : null}
                    {frames.length ? (
                      <ul
                        className="mt-8 grid grid-cols-3 gap-2.5"
                        aria-label={`Quelques montures de ${c.name}`}
                      >
                        {frames.map((f) => (
                          <li key={f.slug}>
                            <Link
                              href={`/produit/${f.slug}`}
                              className="group/pick block border border-line bg-white p-2 transition-colors hover:border-ink/60"
                            >
                              <span className="relative block aspect-[4/3] overflow-hidden bg-sand">
                                <SmartImage
                                  src={f.image}
                                  alt=""
                                  fill
                                  sizes="(min-width:768px) 12vw, 30vw"
                                  className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover/pick:scale-105"
                                />
                              </span>
                              <span className="mt-2 block truncate text-[0.8125rem] font-semibold">
                                {f.name}
                              </span>
                              <span className="figure block text-[0.75rem] text-stone">
                                {formatPrice(f.price, settings.currency)}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <p className="mt-8 flex items-center gap-4">
                      <Link
                        href={href}
                        className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold underline decoration-accent decoration-2 underline-offset-[0.35em] transition-colors hover:decoration-ink"
                      >
                        Voir la collection{" "}
                        <ArrowUpRight className="size-4" strokeWidth={2} />
                      </Link>
                      <span className="figure text-stone">
                        {counts.byCollection[c.id] ?? 0} montures
                      </span>
                    </p>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
