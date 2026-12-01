import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { listCollectionLinks, listProductOptions, listTaxonomy } from "@/lib/admin/queries";
import { AdminPageHeader } from "@/components/admin/page-header";
import { CollectionsManager } from "@/features/admin/taxonomy-managers";

export const metadata: Metadata = { title: "Collections" };

export default async function CollectionsAdminPage() {
  const { supabase } = await requireAdmin();
  const [{ collections }, links, products] = await Promise.all([
    listTaxonomy(supabase),
    listCollectionLinks(supabase),
    listProductOptions(supabase),
  ]);
  return (
    <>
      <AdminPageHeader
        title="Collections"
        description="Sélections personnalisées (Nouvelle collection, Best sellers, Solaire…). Un produit peut appartenir à plusieurs collections."
      />
      <CollectionsManager collections={collections} links={links} products={products} />
    </>
  );
}
