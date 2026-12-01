import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/site/page-intro";
import { ImageReveal, LineReveal, Reveal } from "@/components/site/motion";
import { SmartImage } from "@/components/ui/smart-image";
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
      <section className="container-x pb-12 pt-10 md:pb-20 md:pt-16">
        <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: t.nav.collections, href: "/collections" }, { label: collection.name }]} />
        <div className="mt-10 grid gap-10 md:mt-16 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            {collection.eyebrow ? (
              <Reveal y={8}>
                <p className="eyebrow text-stone">{collection.eyebrow}</p>
              </Reveal>
            ) : null}
            <LineReveal as="h1" text={collection.name} animateOnMount className="display-xl mt-5 text-balance" />
            {collection.description ? (
              <Reveal delay={0.2}>
                <p className="mt-8 max-w-md leading-relaxed text-stone">{collection.description}</p>
              </Reveal>
            ) : null}
          </div>
          {collection.image_url ? (
            <ImageReveal className="aspect-[4/3] bg-sand md:col-span-6">
              <SmartImage src={collection.image_url} alt={collection.name} fill priority sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
            </ImageReveal>
          ) : null}
        </div>
      </section>
      <CatalogView filters={filters} basePath={`/collections/${collection.slug}`} collectionId={collection.id} />
    </>
  );
}
