"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, ExternalLink, Pencil } from "lucide-react";
import { toast } from "sonner";
import { SmartImage } from "@/components/ui/smart-image";
import { Button } from "@/components/ui/button";
import { ConfirmButton, StatusPill, Toggle } from "@/components/admin/ui";
import { formatPrice, formatDate } from "@/lib/utils";
import { t } from "@/i18n";
import type { AdminProductRow } from "@/lib/admin/queries";
import { deleteProduct, duplicateProduct, setProductFlag, setProductStock, type ProductFlag } from "./actions/products";

const FLAG_LABELS: Record<ProductFlag, string> = {
  is_published: "Publié",
  is_featured: "Mis en avant",
  is_new: "Nouveauté",
  is_bestseller: "Best-seller",
};

export function ProductsTable({ rows, currency }: { rows: AdminProductRow[]; currency: string }) {
  const router = useRouter();
  const [optimistic, setOptimistic] = React.useOptimistic(rows, (state, patch: { id: string } & Partial<AdminProductRow>) =>
    state.map((r) => (r.id === patch.id ? { ...r, ...patch } : r)),
  );
  const [, startTransition] = React.useTransition();

  const toggle = (row: AdminProductRow, flag: ProductFlag, value: boolean) => {
    startTransition(async () => {
      setOptimistic({ id: row.id, [flag]: value });
      const res = await setProductFlag(row.id, flag, value);
      if (!res.ok) toast.error(res.error);
      router.refresh();
    });
  };

  const changeStock = (row: AdminProductRow, status: string) => {
    startTransition(async () => {
      setOptimistic({ id: row.id, stock_status: status as AdminProductRow["stock_status"] });
      const res = await setProductStock(row.id, status);
      if (res.ok) toast.success("Disponibilité mise à jour.");
      else toast.error(res.error);
      router.refresh();
    });
  };

  return (
    <div className="overflow-x-auto border border-line bg-white">
      <table className="w-full min-w-[980px] text-sm">
        <thead className="border-b border-line bg-paper text-start">
          <tr className="text-[0.6875rem] uppercase tracking-[0.1em] text-stone">
            <th className="px-4 py-3 text-start font-semibold">Produit</th>
            <th className="px-4 py-3 text-start font-semibold">Prix</th>
            <th className="px-4 py-3 text-start font-semibold">Disponibilité</th>
            {(Object.keys(FLAG_LABELS) as ProductFlag[]).map((f) => (
              <th key={f} className="px-2 py-3 text-center font-semibold">
                {FLAG_LABELS[f]}
              </th>
            ))}
            <th className="px-4 py-3 text-end font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {optimistic.map((row) => (
            <tr key={row.id} className="hover:bg-paper/60">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="relative size-12 shrink-0 overflow-hidden bg-sand">
                    <SmartImage src={row.image} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                  <div className="min-w-0">
                    <Link href={`/admin/produits/${row.id}`} className="block truncate font-medium hover:underline">
                      {row.name}
                    </Link>
                    <p className="truncate text-xs text-stone">
                      {row.reference}
                      {row.brand ? ` · ${row.brand}` : ""}
                      {row.category ? ` · ${row.category}` : ""}
                    </p>
                    <p className="text-[0.6875rem] text-stone">
                      Modifié le {formatDate(row.updated_at)} · {row.view_count} vue(s)
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 tabular-nums">
                {row.discount_price != null ? (
                  <>
                    {formatPrice(row.discount_price, currency)} <s className="text-xs text-stone">{formatPrice(row.price, currency)}</s>
                  </>
                ) : (
                  formatPrice(row.price, currency)
                )}
              </td>
              <td className="px-4 py-3">
                <select
                  value={row.stock_status}
                  onChange={(e) => changeStock(row, e.target.value)}
                  className="h-8 border border-line bg-white px-2 text-xs"
                  aria-label={`Disponibilité de ${row.name}`}
                >
                  {(Object.keys(t.stock) as (keyof typeof t.stock)[]).map((s) => (
                    <option key={s} value={s}>
                      {t.stock[s]}
                    </option>
                  ))}
                </select>
              </td>
              {(Object.keys(FLAG_LABELS) as ProductFlag[]).map((flag) => (
                <td key={flag} className="px-2 py-3 text-center">
                  <Toggle checked={row[flag]} onChange={(v) => toggle(row, flag, v)} label={`${FLAG_LABELS[flag]} — ${row.name}`} />
                </td>
              ))}
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1">
                  {row.is_published ? (
                    <Button asChild variant="ghost" size="icon-sm" title="Voir sur le site">
                      <Link href={`/produit/${row.slug}`} target="_blank" aria-label="Voir sur le site">
                        <ExternalLink />
                      </Link>
                    </Button>
                  ) : (
                    <span className="grid size-8 place-items-center">
                      <StatusPill tone="neutral">Brouillon</StatusPill>
                    </span>
                  )}
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    title="Dupliquer"
                    aria-label={`Dupliquer ${row.name}`}
                    onClick={async () => {
                      const res = await duplicateProduct(row.id);
                      if (res.ok && res.data) {
                        toast.success(res.message ?? "Copie créée.");
                        router.push(`/admin/produits/${res.data.id}`);
                      } else if (!res.ok) toast.error(res.error);
                    }}
                  >
                    <Copy />
                  </Button>
                  <Button asChild variant="ghost" size="icon-sm" title="Modifier">
                    <Link href={`/admin/produits/${row.id}`} aria-label={`Modifier ${row.name}`}>
                      <Pencil />
                    </Link>
                  </Button>
                  <ConfirmButton
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Supprimer ${row.name}`}
                    title={`Supprimer « ${row.name} » ?`}
                    description="Le produit, ses images et ses coloris seront définitivement supprimés."
                    onConfirm={async () => {
                      const res = await deleteProduct(row.id);
                      if (res.ok) {
                        toast.success(res.message ?? "Supprimé.");
                        router.refresh();
                      } else toast.error(res.error);
                    }}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
