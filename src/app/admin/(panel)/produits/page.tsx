import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { listProducts, listTaxonomy, getSettingsAdmin } from "@/lib/admin/queries";
import { AdminPageHeader } from "@/components/admin/page-header";
import { EmptyState } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/form-controls";
import { ProductsTable } from "@/features/admin/products-table";
import { AutoSubmit } from "@/features/admin/auto-submit";
import { t } from "@/i18n";

export const metadata: Metadata = { title: "Produits" };

type SP = Record<string, string | string[] | undefined>;
const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function ProductsPage(props: PageProps<"/admin/produits">) {
  const sp = (await props.searchParams) as SP;
  const { supabase } = await requireAdmin();
  const params = {
    q: str(sp.q).slice(0, 80),
    status: str(sp.statut),
    category: str(sp.categorie),
    brand: str(sp.marque),
    stock: str(sp.stock),
    page: Number(str(sp.page)) || 1,
  };
  const [result, taxonomy, settings] = await Promise.all([listProducts(supabase, params), listTaxonomy(supabase), getSettingsAdmin(supabase)]);
  const pages = Math.max(1, Math.ceil(result.total / result.pageSize));
  const qs = (page: number) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && v && k !== "page") u.set(k, v);
    if (page > 1) u.set("page", String(page));
    const s = u.toString();
    return s ? `?${s}` : "";
  };
  const filtered = !!(params.q || params.status || params.category || params.brand || params.stock);

  return (
    <>
      <AdminPageHeader
        title="Produits"
        description={`${result.total} produit(s)${filtered ? " correspondant aux filtres" : ""}.`}
        actions={
          <Button asChild>
            <Link href="/admin/produits/nouveau">
              <Plus /> Nouveau produit
            </Link>
          </Button>
        }
      />

      <form className="mb-6 grid gap-3 border border-line bg-white p-4 md:grid-cols-[1fr_repeat(4,minmax(0,170px))_auto]" role="search">
        <AutoSubmit />
        <label className="relative">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-stone" />
          <Input name="q" defaultValue={params.q} placeholder="Nom, référence, marque…" className="ps-9" aria-label="Rechercher" />
        </label>
        <NativeSelect name="statut" defaultValue={params.status} aria-label="Statut">
          <option value="">Tous statuts</option>
          <option value="published">Publiés</option>
          <option value="draft">Brouillons</option>
          <option value="featured">Mis en avant</option>
        </NativeSelect>
        <NativeSelect name="categorie" defaultValue={params.category} aria-label="Catégorie">
          <option value="">Toutes catégories</option>
          {taxonomy.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect name="marque" defaultValue={params.brand} aria-label="Marque">
          <option value="">Toutes marques</option>
          {taxonomy.brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </NativeSelect>
        <NativeSelect name="stock" defaultValue={params.stock} aria-label="Stock">
          <option value="">Tout stock</option>
          {(Object.keys(t.stock) as (keyof typeof t.stock)[]).map((s) => (
            <option key={s} value={s}>
              {t.stock[s]}
            </option>
          ))}
        </NativeSelect>
        <div className="flex gap-2">
          <Button type="submit" variant="outline">
            Filtrer
          </Button>
          {filtered ? (
            <Button asChild variant="ghost">
              <Link href="/admin/produits">Effacer</Link>
            </Button>
          ) : null}
        </div>
      </form>

      {result.rows.length ? (
        <ProductsTable rows={result.rows} currency={settings.currency} />
      ) : (
        <EmptyState
          title={filtered ? "Aucun résultat" : "Aucun produit"}
          description={filtered ? "Modifiez vos filtres." : "Créez votre premier produit pour alimenter le catalogue."}
          action={
            <Button asChild>
              <Link href="/admin/produits/nouveau">
                <Plus /> Nouveau produit
              </Link>
            </Button>
          }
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
                <Link href={`/admin/produits${qs(result.page - 1)}`}>Précédent</Link>
              </Button>
            ) : null}
            {result.page < pages ? (
              <Button asChild variant="outline" size="sm">
                <Link href={`/admin/produits${qs(result.page + 1)}`}>Suivant</Link>
              </Button>
            ) : null}
          </div>
        </nav>
      ) : null}
    </>
  );
}
