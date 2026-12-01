import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { listHomepageSectionsAdmin, listProductOptions, listTaxonomy } from "@/lib/admin/queries";
import { AdminPageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { HomepageEditor } from "@/features/admin/homepage-editor";

export const metadata: Metadata = { title: "Page d’accueil" };

export default async function HomepageAdminPage() {
  const { supabase } = await requireAdmin();
  const [sections, { collections }, products] = await Promise.all([
    listHomepageSectionsAdmin(supabase),
    listTaxonomy(supabase),
    listProductOptions(supabase),
  ]);
  return (
    <>
      <AdminPageHeader
        title="Page d’accueil"
        description="Modifiez les textes, images, boutons et sélections de chaque section, leur ordre et leur visibilité."
        actions={
          <Button asChild variant="outline">
            <Link href="/" target="_blank">
              <ExternalLink /> Voir l’accueil
            </Link>
          </Button>
        }
      />
      <HomepageEditor sections={sections} collections={collections} products={products} />
    </>
  );
}
