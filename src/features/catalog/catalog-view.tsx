import Link from "next/link";
import { getCatalog, getCatalogFacets } from "@/lib/data/products";
import { getBrands, getCategories, getSiteSettings } from "@/lib/data/site";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n";
import type { CatalogFilters } from "@/types/models";
import { CatalogShell } from "./catalog-shell";
import { ProductGrid } from "./product-grid";
import { serializeCatalogFilters } from "./params";

/**
 * Server-rendered catalogue: reads real data from Supabase for the current
 * filters and hands the interactive parts to <CatalogShell>.
 */
export async function CatalogView({
  filters,
  basePath,
  fixed = [],
  collectionId,
}: {
  filters: CatalogFilters;
  basePath: string;
  fixed?: (keyof CatalogFilters)[];
  collectionId?: string;
}) {
  const [result, facets, categories, brands, settings] = await Promise.all([
    getCatalog(filters, collectionId),
    getCatalogFacets(),
    getCategories(),
    getBrands(),
    getSiteSettings(),
  ]);

  const shown = result.products.length;
  const hasMore = shown < result.total;
  const nextQs = serializeCatalogFilters({ ...filters, page: filters.page + 1 }, fixed);

  return (
    <CatalogShell
      basePath={basePath}
      filters={filters}
      fixed={fixed}
      facets={facets}
      categories={categories.map((c) => ({ value: c.slug, label: c.name }))}
      brands={brands.map((b) => ({ value: b.slug, label: b.name }))}
      total={result.total}
      currency={settings.currency}
    >
      {shown === 0 ? (
        <div className="flex flex-col items-start border border-line bg-white/50 px-8 py-20 md:items-center md:text-center">
          <p className="display-sm">{t.catalog.empty}</p>
          <p className="mt-3 text-stone">{t.catalog.emptyHint}</p>
          <Button asChild variant="outline" className="mt-8">
            <Link href={basePath}>{t.catalog.clear}</Link>
          </Button>
        </div>
      ) : (
        <>
          <ProductGrid products={result.products} ctx={{ currency: settings.currency, whatsapp: settings.whatsapp }} />
          <div className="mt-16 flex flex-col items-center gap-5">
            <p className="text-sm text-stone">
              {shown} / {result.total}
            </p>
            <div className="h-px w-48 bg-line">
              <div className="h-full bg-ink" style={{ width: `${Math.round((shown / Math.max(result.total, 1)) * 100)}%` }} />
            </div>
            {hasMore ? (
              <Button asChild variant="outline" size="lg">
                <Link href={`${basePath}?${nextQs}`} scroll={false} prefetch={false}>
                  {t.catalog.loadMore}
                </Link>
              </Button>
            ) : null}
          </div>
        </>
      )}
    </CatalogShell>
  );
}

export function CatalogSkeleton() {
  return (
    <div className="container-x grid gap-10 pb-24 pt-20 lg:grid-cols-12" aria-busy aria-label={t.common.loading}>
      <div className="hidden space-y-6 lg:col-span-3 lg:block">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-5 w-2/3 animate-pulse bg-sand" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:col-span-9">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i}>
            <div className="aspect-[4/5] animate-pulse bg-sand" />
            <div className="mt-4 h-3 w-1/3 animate-pulse bg-sand" />
            <div className="mt-2 h-5 w-2/3 animate-pulse bg-sand" />
          </div>
        ))}
      </div>
    </div>
  );
}
