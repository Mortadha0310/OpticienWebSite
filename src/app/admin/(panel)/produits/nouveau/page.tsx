import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { listTaxonomy } from "@/lib/admin/queries";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/features/admin/product-form";

export const metadata: Metadata = { title: "Nouveau produit" };

export default async function NewProductPage() {
  const { supabase } = await requireAdmin();
  const { categories, brands, collections } = await listTaxonomy(supabase);
  return (
    <>
      <AdminPageHeader title="Nouveau produit" back={{ href: "/admin/produits", label: "Produits" }} />
      <ProductForm initial={null} categories={categories} brands={brands} collections={collections} />
    </>
  );
}
