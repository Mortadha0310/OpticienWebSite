import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { ImageReveal, Reveal } from "@/components/site/motion";
import { SmartImage } from "@/components/ui/smart-image";
import { getCollections } from "@/lib/data/site";
import { getProductCounts } from "@/lib/data/products";
import { cn } from "@/lib/utils";
import { t } from "@/i18n";

export const metadata: Metadata = {
  title: "Collections",
  description: "Nos sélections de montures : nouveautés, solaires, collections femme, homme et pièces d’exception.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const [collections, counts] = await Promise.all([getCollections(), getProductCounts()]);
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
          <ul className="space-y-20 md:space-y-28">
            {collections.map((c, i) => {
              const reverse = i % 2 === 1;
              return (
                <li key={c.id}>
                  <Link href={`/collections/${c.slug}`} className="group grid items-end gap-8 md:grid-cols-12 md:gap-10">
                    <ImageReveal className={cn("aspect-[4/3] overflow-hidden rounded-[28px] bg-sand md:col-span-7", reverse && "md:order-2 md:col-start-6")}>
                      <SmartImage
                        src={c.image_url}
                        alt={c.name}
                        fill
                        sizes="(min-width:768px) 58vw, 100vw"
                        className="object-cover transition-transform duration-[1.6s] ease-[var(--ease-out-expo)] group-hover:scale-105"
                      />
                    </ImageReveal>
                    <Reveal className={cn("md:col-span-4", reverse ? "md:order-1 md:col-start-1" : "md:col-start-9")}>
                      <h2 className="display-lg">{c.name}</h2>
                      {c.description ? <p className="mt-5 max-w-sm leading-relaxed text-stone">{c.description}</p> : null}
                      <p className="mt-8 flex items-center gap-4">
                        <span className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold underline decoration-accent decoration-2 underline-offset-[0.35em]">
                          {t.common.discover} <ArrowUpRight className="size-4" strokeWidth={2} />
                        </span>
                        <span className="figure text-stone">{counts.byCollection[c.id] ?? 0} montures</span>
                      </p>
                    </Reveal>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
