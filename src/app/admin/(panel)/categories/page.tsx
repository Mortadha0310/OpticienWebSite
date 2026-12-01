import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { countProductsBy, listTaxonomy } from "@/lib/admin/queries";
import { AdminPageHeader } from "@/components/admin/page-header";
import { CategoriesManager } from "@/features/admin/taxonomy-managers";

export const metadata: Metadata = { title: "Catégories" };

export default async function CategoriesPage() {
  const { supabase } = await requireAdmin();
  const [{ categories }, counts] = await Promise.all([listTaxonomy(supabase), countProductsBy(supabase, "category_id")]);
  return (
    <>
      <AdminPageHeader
        title="Catégories"
        description="Les catégories principales apparaissent dans le menu du site (ex. Lunettes de vue, Lunettes de soleil)."
      />
      <CategoriesManager categories={categories} counts={counts} />
    </>
  );
}
