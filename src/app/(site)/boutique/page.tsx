import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro } from "@/components/site/page-intro";
import { CatalogSkeleton, CatalogView } from "@/features/catalog/catalog-view";
import { parseCatalogParams } from "@/features/catalog/params";
import { t } from "@/i18n";

export async function generateMetadata(props: PageProps<"/boutique">): Promise<Metadata> {
  const sp = await props.searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  return {
    title: q ? `Recherche « ${q.slice(0, 60)} »` : "Boutique — lunettes de vue et de soleil",
    description: "Découvrez toutes nos montures : lunettes de vue, lunettes de soleil, nouveautés et marques sélectionnées.",
    alternates: { canonical: "/boutique" },
    // Filtered / search variants should not be indexed separately.
    robots: Object.keys(sp).length ? { index: false, follow: true } : undefined,
  };
}

export default function ShopPage(props: PageProps<"/boutique">) {
  return (
    <>
      <PageIntro
        eyebrow={t.nav.shop}
        title={"Toutes nos\nmontures"}
        description="Lunettes de vue et de soleil sélectionnées pour la qualité de leurs matériaux et la justesse de leurs lignes."
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.shop }]}
      />
      <Suspense fallback={<CatalogSkeleton />}>
        <ShopResults searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function ShopResults({ searchParams }: { searchParams: PageProps<"/boutique">["searchParams"] }) {
  const filters = parseCatalogParams(await searchParams);
  return <CatalogView filters={filters} basePath="/boutique" />;
}
