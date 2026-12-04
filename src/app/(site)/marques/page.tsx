import type { Metadata } from "next";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal } from "@/components/site/motion";
import { BrandCard, brandPackshots } from "@/features/brands/brand-card";
import { getTryOnCatalog } from "@/lib/data/tryon";
import { getBrands } from "@/lib/data/site";
import { getProductCounts } from "@/lib/data/products";
import { t } from "@/i18n";

export const metadata: Metadata = {
  title: "Marques",
  description: "Les maisons de lunetterie présentes en boutique.",
  alternates: { canonical: "/marques" },
};

export default async function BrandsPage() {
  const [brands, counts, catalog] = await Promise.all([
    getBrands(),
    getProductCounts(),
    getTryOnCatalog(),
  ]);
  const images = brandPackshots(catalog);
  return (
    <>
      <PageIntro
        eyebrow={t.nav.brands}
        title={"Les\nmarques"}
        description="Des maisons choisies pour leur savoir-faire, leurs matériaux et leur regard sur la lunetterie."
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.brands }]}
      />
      <section className="container-x py-14 md:py-20">
        {brands.length === 0 ? (
          <p className="border border-line px-8 py-16 text-center text-stone">
            Les marques seront bientôt présentées.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {brands.map((brand, i) => (
              <Reveal as="li" key={brand.id} delay={(i % 3) * 0.06} y={16}>
                <BrandCard
                  brand={brand}
                  count={counts.byBrand[brand.id] ?? 0}
                  images={images[brand.name] ?? []}
                  size="lg"
                />
              </Reveal>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
