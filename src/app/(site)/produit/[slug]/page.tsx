import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/products";
import { getSiteSettings } from "@/lib/data/site";
import { Breadcrumbs } from "@/components/site/page-intro";
import { SectionHeading } from "@/components/site/section-heading";
import { JsonLd } from "@/components/site/json-ld";
import { ProductViewTracker } from "@/components/site/tracker";
import { ProductDetail } from "@/features/product/product-detail";
import { ProductGrid } from "@/features/catalog/product-grid";
import { absoluteUrl, getSiteUrl, truncate } from "@/lib/utils";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/seo";
import { t } from "@/i18n";

type Props = PageProps<"/produit/[slug]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produit introuvable", robots: { index: false } };
  const title = product.seo_title || `${product.name}${product.brand ? ` — ${product.brand.name}` : ""}`;
  const description =
    product.seo_description ||
    truncate(product.description, 155) ||
    `${product.name}, ${product.category?.name?.toLowerCase() ?? "monture"}${product.brand ? ` ${product.brand.name}` : ""}.`;
  const image = product.images[0]?.url;
  return {
    title,
    description,
    alternates: { canonical: `/produit/${product.slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/produit/${product.slug}`,
      images: image ? [{ url: image, alt: product.images[0]?.alt || product.name }] : undefined,
    },
  };
}

export default function ProductPage(props: Props) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={props.params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: Props["params"] }) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSiteSettings()]);
  if (!product) notFound();

  const url = absoluteUrl(`/produit/${product.slug}`);
  const crumbs = [
    { label: t.nav.home, href: "/" },
    { label: t.nav.shop, href: "/boutique" },
    ...(product.category ? [{ label: product.category.name, href: `/boutique/${product.category.slug}` }] : []),
    { label: product.name },
  ];

  return (
    <>
      <JsonLd data={productJsonLd(product, settings, url)} />
      <JsonLd
        data={breadcrumbJsonLd(
          crumbs.map((c) => ({ name: c.label, url: c.href ? `${getSiteUrl()}${c.href}` : url })),
        )}
      />
      <ProductViewTracker productId={product.id} />
      <div className="container-x pb-20 pt-8 md:pt-12">
        <Breadcrumbs items={crumbs} className="mb-8 md:mb-12" />
        <ProductDetail product={product} currency={settings.currency} whatsapp={settings.whatsapp} phone={settings.phone} productUrl={url} />
      </div>
      <Suspense fallback={null}>
        <Related productId={product.id} categoryId={product.category?.id ?? null} brandSlug={product.brand?.slug ?? null} />
      </Suspense>
    </>
  );
}

async function Related({ productId, categoryId, brandSlug }: { productId: string; categoryId: string | null; brandSlug: string | null }) {
  const [related, settings] = await Promise.all([getRelatedProducts({ id: productId, categoryId, brandSlug }), getSiteSettings()]);
  if (!related.length) return null;
  return (
    <section className="border-t border-line py-20 md:py-28">
      <div className="container-x">
        <SectionHeading eyebrow="Sélection" title={t.product.related} link={{ href: "/boutique", label: t.common.seeAll }} />
        <div className="mt-12">
          <ProductGrid products={related.slice(0, 4)} ctx={{ currency: settings.currency, whatsapp: settings.whatsapp }} columns={4} />
        </div>
      </div>
    </section>
  );
}

function ProductSkeleton() {
  return (
    <div className="container-x grid gap-10 pb-20 pt-20 md:grid-cols-12" aria-busy aria-label={t.common.loading}>
      <div className="aspect-[4/5] animate-pulse bg-sand md:col-span-7" />
      <div className="space-y-5 md:col-span-5">
        <div className="h-3 w-24 animate-pulse bg-sand" />
        <div className="h-14 w-3/4 animate-pulse bg-sand" />
        <div className="h-4 w-32 animate-pulse bg-sand" />
        <div className="h-24 w-full animate-pulse bg-sand" />
        <div className="h-14 w-full animate-pulse bg-sand" />
      </div>
    </div>
  );
}
