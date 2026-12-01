import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/site/page-intro";
import { SmartImage } from "@/components/ui/smart-image";
import { BenchMat } from "@/components/site/bench-mat";
import { CatalogSkeleton, CatalogView } from "@/features/catalog/catalog-view";
import { parseCatalogParams } from "@/features/catalog/params";
import { getCollectionBySlug } from "@/lib/data/products";
import { t } from "@/i18n";

type Props = PageProps<"/collections/[slug]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return { title: "Collection introuvable", robots: { index: false } };
  return {
    title: collection.seo_title || collection.name,
    description: collection.seo_description || collection.description || undefined,
    alternates: { canonical: `/collections/${collection.slug}` },
    openGraph: collection.image_url ? { images: [{ url: collection.image_url }] } : undefined,
  };
}

export default function CollectionPage(props: Props) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CollectionContent params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function CollectionContent({ params, searchParams }: { params: Props["params"]; searchParams: Props["searchParams"] }) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();
  const filters = parseCatalogParams(await searchParams);

  return (
    <>
      <section className="bench relative isolate overflow-hidden">
        <BenchMat id="collection-mat" />
        <div className="container-x grid gap-10 pb-12 pt-8 md:grid-cols-12 md:items-end md:pb-16 md:pt-10">
          <div className="md:col-span-6">
            <Breadcrumbs
              tone="bench"
              items={[{ label: t.nav.home, href: "/" }, { label: t.nav.collections, href: "/collections" }, { label: collection.name }]}
            />
            <h1 className="display-xl mt-10 md:mt-14">{collection.name}</h1>
            {collection.description ? (
              <p className="mt-6 max-w-[44ch] text-[1.0625rem] leading-relaxed text-on-bench-muted">{collection.description}</p>
            ) : null}
          </div>
          {collection.image_url ? (
            <div className="bg-white p-2 shadow-[0_28px_40px_-24px_rgb(0_0_0/0.6)] md:col-span-6">
              <div className="relative aspect-[16/10] overflow-hidden bg-sand">
                <SmartImage src={collection.image_url} alt="" fill priority sizes="(min-width:768px) 48vw, 100vw" className="object-cover" />
              </div>
            </div>
          ) : null}
        </div>
        <div aria-hidden className="ruler absolute inset-x-0 bottom-0 text-on-bench-muted" />
      </section>
      <CatalogView filters={filters} basePath={`/collections/${collection.slug}`} collectionId={collection.id} />
    </>
  );
}
