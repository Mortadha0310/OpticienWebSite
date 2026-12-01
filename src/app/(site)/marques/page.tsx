import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal } from "@/components/site/motion";
import { SmartImage } from "@/components/ui/smart-image";
import { getBrands } from "@/lib/data/site";
import { getProductCounts } from "@/lib/data/products";
import { t } from "@/i18n";

export const metadata: Metadata = {
  title: "Marques",
  description: "Les maisons de lunetterie présentes en boutique.",
  alternates: { canonical: "/marques" },
};

export default async function BrandsPage() {
  const [brands, counts] = await Promise.all([getBrands(), getProductCounts()]);
  return (
    <>
      <PageIntro
        eyebrow={t.nav.brands}
        title={"Les\nmarques"}
        description="Des maisons choisies pour leur savoir-faire, leurs matériaux et leur regard sur la lunetterie."
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.brands }]}
      />
      <section className="container-x pb-28">
        {brands.length === 0 ? (
          <p className="border border-line px-8 py-16 text-center text-stone">Les marques seront bientôt présentées.</p>
        ) : (
          <ul className="grid border-s border-t border-line sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((brand, i) => (
              <Reveal as="li" key={brand.id} delay={(i % 3) * 0.06} y={16} className="border-b border-e border-line">
                  <Link href={`/marques/${brand.slug}`} className="group flex h-full min-h-72 flex-col justify-between p-8 transition-colors duration-500 hover:bg-sand md:p-10">
                    <div className="flex items-start justify-between gap-4">
                      {brand.logo_url ? (
                        <span className="relative block h-14 w-40">
                          <SmartImage src={brand.logo_url} alt={brand.name} fill sizes="160px" className="object-contain object-left" />
                        </span>
                      ) : (
                        <span className="label-xs text-stone">{String(i + 1).padStart(2, "0")}</span>
                      )}
                      <ArrowUpRight className="size-5 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={1.2} />
                    </div>
                    <div className="mt-12">
                      <h2 className="font-display text-4xl leading-none group-hover:italic">{brand.name}</h2>
                      {brand.description ? <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-stone">{brand.description}</p> : null}
                      <p className="label-xs mt-6 text-stone">{counts.byBrand[brand.id] ?? 0} modèles</p>
                    </div>
                  </Link>
              </Reveal>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
