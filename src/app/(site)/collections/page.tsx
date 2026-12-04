import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { ImageReveal, Reveal } from "@/components/site/motion";
import { SmartImage } from "@/components/ui/smart-image";
import { getCollections } from "@/lib/data/site";
import { getProductCounts } from "@/lib/data/products";
import { cn, formatPrice } from "@/lib/utils";
import { getCollectionPicks } from "@/lib/data/tryon";
import { getSiteSettings } from "@/lib/data/site";
import { t } from "@/i18n";

export const metadata: Metadata = {
  title: "Collections",
  description: "Nos sélections de montures : nouveautés, solaires, collections femme, homme et pièces d’exception.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const [collections, counts, picks, settings] = await Promise.all([getCollections(), getProductCounts(), getCollectionPicks(), getSiteSettings()]);
  return (
    <>
      <PageIntro
        eyebrow={t.nav.collections}
        title={"Nos\ncollections"}
        description="Des sélections composées en boutique, au fil des saisons et des envies."
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.collections }]}
      />
      <section className="container-x py-20 md:py-28">
        {collections.length === 0 ? (
          <p className="rounded-3xl bg-white px-8 py-16 text-center text-stone">Les collections seront bientôt disponibles.</p>
        ) : (
          <ul className="space-y-16 md:space-y-24">
            {collections.map((c, i) => {
              const reverse = i % 2 === 1;
              const frames = (picks[c.id] ?? []).slice(0, 3);
              return (
                <li key={c.id} className="grid gap-6 md:grid-cols-12 md:items-center md:gap-10">
                  <Link
                    href={`/collections/${c.slug}`}
                    className={cn("group block md:col-span-7", reverse && "md:order-2")}
                    aria-label={c.name}
                    tabIndex={-1}
                  >
                    <ImageReveal className="aspect-[3/2] overflow-hidden rounded-[28px] bg-sand">
                      <SmartImage
                        src={c.image_url}
                        alt=""
                        fill
                        sizes="(min-width:768px) 58vw, 100vw"
                        className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
                      />
                    </ImageReveal>
                  </Link>
                  <Reveal className={cn("md:col-span-5", reverse && "md:order-1")}>
                    <h2 className="display-lg">
                      <Link href={`/collections/${c.slug}`} className="transition-colors hover:text-accent-ink">
                        {c.name}
                      </Link>
                    </h2>
                    {c.description ? <p className="mt-4 max-w-[44ch] leading-relaxed text-stone">{c.description}</p> : null}
                    {frames.length ? (
                      <ul className="mt-7 grid grid-cols-3 gap-2">
                        {frames.map((f) => (
                          <li key={f.slug}>
                            <Link href={`/produit/${f.slug}`} className="group/pick block rounded-2xl bg-white p-1.5 transition-shadow duration-500 hover:shadow-[0_18px_34px_-26px_rgb(15_18_22/0.45)]">
                              <span className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-sand">
                                <SmartImage src={f.image} alt="" fill sizes="(min-width:768px) 12vw, 30vw" className="object-cover" />
                              </span>
                              <span className="block px-1.5 pb-1 pt-2">
                                <span className="block truncate text-[0.875rem] font-semibold leading-tight group-hover/pick:text-accent-ink">{f.name}</span>
                                <span className="figure mt-0.5 block truncate text-[0.8125rem] text-stone">{formatPrice(f.price, settings.currency)}</span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <p className="mt-7 flex items-center gap-4">
                      <Link
                        href={`/collections/${c.slug}`}
                        className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold underline decoration-accent decoration-2 underline-offset-[0.35em] hover:decoration-ink"
                      >
                        Voir la collection <ArrowUpRight className="size-4" strokeWidth={2} />
                      </Link>
                      <span className="text-stone">
                        <span className="figure text-ink">{counts.byCollection[c.id] ?? 0}</span> montures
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
