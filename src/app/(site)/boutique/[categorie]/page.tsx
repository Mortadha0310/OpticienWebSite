import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/site/page-intro";
import { CatalogSkeleton, CatalogView } from "@/features/catalog/catalog-view";
import { parseCatalogParams } from "@/features/catalog/params";
import { getCategories } from "@/lib/data/site";
import { t } from "@/i18n";

type Props = PageProps<"/boutique/[categorie]">;

async function findCategory(slug: string) {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { categorie } = await props.params;
  const category = await findCategory(categorie);
  if (!category) return { title: "Catégorie introuvable" };
  const sp = await props.searchParams;
  return {
    title: category.seo_title || category.name,
    description: category.seo_description || category.description || `${category.name} : découvrez notre sélection de montures.`,
    alternates: { canonical: `/boutique/${category.slug}` },
    robots: Object.keys(sp).length ? { index: false, follow: true } : undefined,
  };
}

export default function CategoryPage(props: Props) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CategoryContent params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function CategoryContent({ params, searchParams }: { params: Props["params"]; searchParams: Props["searchParams"] }) {
  const { categorie } = await params;
  const category = await findCategory(categorie);
  if (!category) notFound();
  const filters = parseCatalogParams(await searchParams, { categories: [category.slug] });

  return (
    <>
      <PageIntro
        eyebrow={t.nav.shop}
        title={category.name}
        description={category.description}
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.shop, href: "/boutique" }, { label: category.name }]}
      />
      <CatalogView filters={filters} basePath={`/boutique/${category.slug}`} fixed={["categories"]} />
    </>
  );
}
