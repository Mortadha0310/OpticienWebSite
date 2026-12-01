import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { listRequests } from "@/lib/admin/queries";
import { AdminPageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/form-controls";
import { AutoSubmit } from "@/features/admin/auto-submit";
import { RequestsTable } from "@/features/admin/requests-table";

export const metadata: Metadata = { title: "Demandes de contact" };

const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function RequestsPage(props: PageProps<"/admin/demandes">) {
  const sp = await props.searchParams;
  const { supabase } = await requireAdmin();
  const params = {
    q: str(sp.q).slice(0, 80),
    status: str(sp.statut),
    from: str(sp.du),
    to: str(sp.au),
    page: Number(str(sp.page)) || 1,
  };
  const result = await listRequests(supabase, params);
  const pages = Math.max(1, Math.ceil(result.total / result.pageSize));
  const filtered = !!(params.q || params.status || params.from || params.to);
  const qs = (page: number) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && v && k !== "page" && k !== "id") u.set(k, v);
    if (page > 1) u.set("page", String(page));
    const s = u.toString();
    return s ? `?${s}` : "";
  };

  return (
    <>
      <AdminPageHeader title="Demandes de contact" description={`${result.total} demande(s)${filtered ? " correspondant aux filtres" : ""}.`} />
      <form className="mb-6 grid gap-3 border border-line bg-white p-4 md:grid-cols-[1fr_180px_160px_160px_auto]" role="search">
        <AutoSubmit />
        <label className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-stone" />
          <Input name="q" defaultValue={params.q} placeholder="Nom, téléphone, e-mail, produit…" className="ps-9" aria-label="Rechercher" />
        </label>
        <NativeSelect name="statut" defaultValue={params.status} aria-label="Statut">
          <option value="">Tous statuts</option>
          <option value="new">Nouvelles</option>
          <option value="contacted">Contactées</option>
          <option value="completed">Traitées</option>
        </NativeSelect>
        <Input type="date" name="du" defaultValue={params.from} aria-label="Depuis le" />
        <Input type="date" name="au" defaultValue={params.to} aria-label="Jusqu’au" />
        <div className="flex gap-2">
          <Button type="submit" variant="outline">
            Filtrer
          </Button>
          {filtered ? (
            <Button asChild variant="ghost">
              <Link href="/admin/demandes">Effacer</Link>
            </Button>
          ) : null}
        </div>
      </form>

      {result.rows.length ? (
        <RequestsTable rows={result.rows} openId={str(sp.id) || null} />
      ) : (
        <EmptyState
          title={filtered ? "Aucun résultat" : "Aucune demande"}
          description={filtered ? "Modifiez vos filtres." : "Les demandes envoyées depuis le site apparaîtront ici."}
        />
      )}

      {pages > 1 ? (
        <nav className="mt-6 flex items-center justify-between text-sm" aria-label="Pagination">
          <span className="text-stone">
            Page {result.page} / {pages}
          </span>
          <div className="flex gap-2">
            {result.page > 1 ? (
              <Button asChild variant="outline" size="sm">
                <Link href={`/admin/demandes${qs(result.page - 1)}`}>Précédent</Link>
              </Button>
            ) : null}
            {result.page < pages ? (
              <Button asChild variant="outline" size="sm">
                <Link href={`/admin/demandes${qs(result.page + 1)}`}>Suivant</Link>
              </Button>
            ) : null}
          </div>
        </nav>
      ) : null}
    </>
  );
}
