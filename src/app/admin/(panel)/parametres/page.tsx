import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { getSettingsAdmin } from "@/lib/admin/queries";
import { AdminPageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/features/admin/settings-form";

export const metadata: Metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const settings = await getSettingsAdmin(supabase);
  return (
    <>
      <AdminPageHeader title="Paramètres" description="Informations de la boutique, coordonnées, horaires, réseaux sociaux, couleurs et contenus." />
      <SettingsForm settings={settings} />
    </>
  );
}
