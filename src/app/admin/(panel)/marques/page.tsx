import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { countProductsBy, listTaxonomy } from "@/lib/admin/queries";
import { AdminPageHeader } from "@/components/admin/page-header";
import { BrandsManager } from "@/features/admin/taxonomy-managers";

export const metadata: Metadata = { title: "Marques" };

export default async function BrandsAdminPage() {
  const { supabase } = await requireAdmin();
  const [{ brands }, counts] = await Promise.all([listTaxonomy(supabase), countProductsBy(supabase, "brand_id")]);
  return (
    <>
      <AdminPageHeader title="Marques" description="Logos, descriptions et mise en avant des marques sur la page d’accueil." />
      <BrandsManager brands={brands} counts={counts} />
    </>
  );
}
