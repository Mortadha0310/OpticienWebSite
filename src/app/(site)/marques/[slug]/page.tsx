import { brandLine } from "@/features/brands/brand-card";
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { SmartImage } from "@/components/ui/smart-image";
import { CatalogSkeleton, CatalogView } from "@/features/catalog/catalog-view";
import { parseCatalogParams } from "@/features/catalog/params";
import { getBrands } from "@/lib/data/site";
import { t } from "@/i18n";

type Props = PageProps<"/marques/[slug]">;

async function findBrand(slug: string) {
  return (await getBrands()).find((b) => b.slug === slug) ?? null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const brand = await findBrand(slug);
  if (!brand) return { title: "Marque introuvable", robots: { index: false } };
  return {
    title: `${brand.name} — lunettes`,
    description: brandLine(brand.description) || `Découvrez les montures ${brand.name} disponibles en boutique.`,
    alternates: { canonical: `/marques/${brand.slug}` },
  };
}

export default function BrandPage(props: Props) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <BrandContent params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function BrandContent({ params, searchParams }: { params: Props["params"]; searchParams: Props["searchParams"] }) {
  const { slug } = await params;
  const brand = await findBrand(slug);
  if (!brand) notFound();
  const filters = parseCatalogParams(await searchParams, { brands: [brand.slug] });
  return (
    <>
      <PageIntro
        eyebrow={t.nav.brands}
        title={brand.name}
        description={brandLine(brand.description)}
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.brands, href: "/marques" }, { label: brand.name }]}
        aside={
          <div className="mt-6 flex items-center gap-6">
            {brand.logo_url ? (
              <span className="relative block h-12 w-32">
                <SmartImage src={brand.logo_url} alt={brand.name} fill sizes="128px" className="object-contain object-left" />
              </span>
            ) : null}
            {brand.website_url ? (
              <a href={brand.website_url} target="_blank" rel="noopener noreferrer" className="link-underline inline-flex items-center gap-2 text-sm">
                Site officiel <ExternalLink className="size-3.5" />
              </a>
            ) : null}
          </div>
        }
      />
      <CatalogView filters={filters} basePath={`/marques/${brand.slug}`} fixed={["brands"]} />
    </>
  );
}
