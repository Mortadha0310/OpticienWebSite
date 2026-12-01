import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/admin/auth";
import { getSettingsAdmin } from "@/lib/admin/queries";

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminFrame>{children}</AdminFrame>
    </Suspense>
  );
}

async function AdminFrame({ children }: { children: React.ReactNode }) {
  const { admin, supabase } = await requireAdmin();
  const [settings, { count }] = await Promise.all([
    getSettingsAdmin(supabase),
    supabase.from("contact_requests").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);
  return (
    <AdminShell storeName={settings.store_name} email={admin.email} newRequests={count ?? 0}>
      <Suspense fallback={<AdminLoading inline />}>{children}</Suspense>
    </AdminShell>
  );
}

function AdminLoading({ inline = false }: { inline?: boolean }) {
  return (
    <div className={inline ? "space-y-4" : "grid min-h-dvh place-items-center"} aria-busy aria-label="Chargement">
      {inline ? (
        <>
          <div className="h-10 w-64 animate-pulse bg-line/70" />
          <div className="h-64 animate-pulse bg-white" />
        </>
      ) : (
        <div className="size-8 animate-spin rounded-full border-2 border-line border-t-ink" />
      )}
    </div>
  );
}
