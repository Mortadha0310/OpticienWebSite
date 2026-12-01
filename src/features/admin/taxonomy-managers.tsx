"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, type FieldValues, type Path, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Checkbox, Field, Input, NativeSelect, Textarea } from "@/components/ui/form-controls";
import { SmartImage } from "@/components/ui/smart-image";
import { ConfirmButton, EmptyState, StatusPill, Toggle } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/image-field";
import { brandSchema, categorySchema, collectionSchema } from "@/lib/validation/admin";
import { slugify } from "@/lib/utils";
import type { Brand, Category, Collection } from "@/types/models";
import type { ProductOption } from "@/lib/admin/queries";
import type { ActionResult } from "@/lib/admin/action";
import { deleteBrand, deleteCategory, deleteCollection, saveBrand, saveCategory, saveCollection } from "./actions/taxonomy";

/* -------------------------------------------------------------------------- */
/* Shared helpers                                                             */
/* -------------------------------------------------------------------------- */

function useAutoSlug<T extends FieldValues>(form: UseFormReturn<T>, enabled: boolean) {
  const name = form.watch("name" as Path<T>) as string;
  React.useEffect(() => {
    if (enabled) form.setValue("slug" as Path<T>, slugify(name ?? "") as T[Path<T>]);
  }, [name, enabled, form]);
}

async function handleResult(
  res: ActionResult<unknown>,
  form: UseFormReturn<FieldValues>,
  onDone: () => void,
) {
  if (res.ok) {
    toast.success(res.message ?? "Enregistré.");
    onDone();
    return;
  }
  toast.error(res.error);
  for (const [k, message] of Object.entries(res.fieldErrors ?? {})) form.setError(k, { message });
}

function FormDialog({
  open,
  onOpenChange,
  title,
  children,
  onSubmit,
  submitting,
  wide,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  children: React.ReactNode;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  wide?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={wide ? "max-w-3xl" : "max-w-2xl"}>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>Les modifications sont visibles immédiatement sur le site.</DialogDescription>
        <form onSubmit={onSubmit} noValidate className="mt-6 grid gap-5">
          {children}
          <div className="mt-2 flex justify-end gap-3 border-t border-line pt-5">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="animate-spin" /> : null} Enregistrer
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ToggleField<T extends FieldValues>({ form, name, label }: { form: UseFormReturn<T>; name: Path<T>; label: string }) {
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field }) => (
        <label className="flex items-center justify-between gap-4 border border-line px-4 py-3 text-sm">
          {label}
          <Toggle checked={!!field.value} onChange={field.onChange} label={label} />
        </label>
      )}
    />
  );
}

const fe = (form: UseFormReturn<FieldValues>, name: string) => form.formState.errors[name]?.message as string | undefined;

/* -------------------------------------------------------------------------- */
/* Categories                                                                 */
/* -------------------------------------------------------------------------- */

export function CategoriesManager({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<Category | "new" | null>(null);
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setEditing("new")}>
          <Plus /> Nouvelle catégorie
        </Button>
      </div>
      {categories.length ? (
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-line bg-paper text-[0.6875rem] uppercase tracking-[0.1em] text-stone">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">Catégorie</th>
                <th className="px-4 py-3 text-start font-semibold">Parent</th>
                <th className="px-4 py-3 text-start font-semibold">Produits</th>
                <th className="px-4 py-3 text-start font-semibold">Ordre</th>
                <th className="px-4 py-3 text-start font-semibold">Statut</th>
                <th className="px-4 py-3 text-end font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {categories.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-stone">/boutique/{c.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-stone">{categories.find((p) => p.id === c.parent_id)?.name ?? "—"}</td>
                  <td className="px-4 py-3 tabular-nums">{counts[c.id] ?? 0}</td>
                  <td className="px-4 py-3 tabular-nums">{c.sort_order}</td>
                  <td className="space-x-1 px-4 py-3">
                    <StatusPill tone={c.is_active ? "green" : "neutral"}>{c.is_active ? "Active" : "Masquée"}</StatusPill>
                    {c.show_in_menu ? <StatusPill tone="neutral">Menu</StatusPill> : null}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => setEditing(c)} aria-label={`Modifier ${c.name}`}>
                        <Pencil />
                      </Button>
                      <ConfirmButton
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Supprimer ${c.name}`}
                        title={`Supprimer « ${c.name} » ?`}
                        description="Les produits de cette catégorie seront conservés, sans catégorie."
                        onConfirm={async () => {
                          const res = await deleteCategory(c.id);
                          if (res.ok) {
                            toast.success(res.message ?? "Supprimée.");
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
      ) : (
        <EmptyState title="Aucune catégorie" description="Créez par exemple « Lunettes de vue » et « Lunettes de soleil »." />
      )}
      {editing ? (
        <CategoryDialog
          key={editing === "new" ? "new" : editing.id}
          category={editing === "new" ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      ) : null}
    </>
  );
}

function CategoryDialog({
  category,
  categories,
  onClose,
  onSaved,
}: {
  category: Category | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const form = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      description: category?.description ?? "",
      image_url: category?.image_url ?? "",
      parent_id: category?.parent_id ?? "",
      sort_order: category?.sort_order ?? (categories.length + 1) * 10,
      is_active: category?.is_active ?? true,
      show_in_menu: category?.show_in_menu ?? true,
      seo_title: category?.seo_title ?? "",
      seo_description: category?.seo_description ?? "",
    },
  });
  useAutoSlug(form, !category);
  const f = form as unknown as UseFormReturn<FieldValues>;
  const submit = form.handleSubmit(async (values) => handleResult(await saveCategory(category?.id ?? null, values), f, onSaved));

  return (
    <FormDialog open onOpenChange={(o) => !o && onClose()} title={category ? "Modifier la catégorie" : "Nouvelle catégorie"} onSubmit={submit} submitting={form.formState.isSubmitting}>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Nom *" htmlFor="c-name" error={fe(f, "name")}>
          <Input id="c-name" {...form.register("name")} />
        </Field>
        <Field label="Slug *" htmlFor="c-slug" error={fe(f, "slug")}>
          <Input id="c-slug" {...form.register("slug")} />
        </Field>
        <Field label="Catégorie parente" htmlFor="c-parent">
          <NativeSelect id="c-parent" {...form.register("parent_id")}>
            <option value="">— Aucune (niveau principal) —</option>
            {categories
              .filter((c) => c.id !== category?.id)
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </NativeSelect>
        </Field>
        <Field label="Ordre d’affichage" htmlFor="c-sort" error={fe(f, "sort_order")}>
          <Input id="c-sort" type="number" {...form.register("sort_order")} />
        </Field>
      </div>
      <Field label="Description" htmlFor="c-desc" error={fe(f, "description")}>
        <Textarea id="c-desc" rows={3} {...form.register("description")} />
      </Field>
      <Controller
        control={form.control}
        name="image_url"
        render={({ field }) => (
          <Field label="Image (menu et page catégorie)">
            <ImageField value={field.value as string} onChange={field.onChange} folder="categories" aspect="aspect-[16/7]" />
          </Field>
        )}
      />
      <div className="grid gap-3 md:grid-cols-2">
        <ToggleField form={form} name="is_active" label="Active (visible)" />
        <ToggleField form={form} name="show_in_menu" label="Afficher dans le menu" />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Titre SEO" htmlFor="c-seo-t" error={fe(f, "seo_title")}>
          <Input id="c-seo-t" {...form.register("seo_title")} />
        </Field>
        <Field label="Description SEO" htmlFor="c-seo-d" error={fe(f, "seo_description")}>
          <Input id="c-seo-d" {...form.register("seo_description")} />
        </Field>
      </div>
    </FormDialog>
  );
}

/* -------------------------------------------------------------------------- */
/* Brands                                                                     */
/* -------------------------------------------------------------------------- */

export function BrandsManager({ brands, counts }: { brands: Brand[]; counts: Record<string, number> }) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<Brand | "new" | null>(null);
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setEditing("new")}>
          <Plus /> Nouvelle marque
        </Button>
      </div>
      {brands.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {brands.map((b) => (
            <li key={b.id} className="flex flex-col border border-line bg-white">
              <div className="relative flex h-28 items-center justify-center border-b border-line bg-paper">
                {b.logo_url ? (
                  <SmartImage src={b.logo_url} alt={b.name} fill sizes="300px" className="object-contain p-6" />
                ) : (
                  <span className="font-display text-3xl">{b.name}</span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{b.name}</p>
                    <p className="text-xs text-stone">
                      {counts[b.id] ?? 0} produit(s) · ordre {b.sort_order}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <StatusPill tone={b.is_active ? "green" : "neutral"}>{b.is_active ? "Active" : "Masquée"}</StatusPill>
                    {b.is_featured ? <StatusPill tone="amber">Accueil</StatusPill> : null}
                  </div>
                </div>
                {b.description ? <p className="mt-3 line-clamp-2 text-sm text-stone">{b.description}</p> : null}
                <div className="mt-auto flex justify-end gap-1 pt-4">
                  <Button variant="ghost" size="sm" onClick={() => setEditing(b)}>
                    <Pencil /> Modifier
                  </Button>
                  <ConfirmButton
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Supprimer ${b.name}`}
                    title={`Supprimer « ${b.name} » ?`}
                    description="Les produits de cette marque seront conservés, sans marque."
                    onConfirm={async () => {
                      const res = await deleteBrand(b.id);
                      if (res.ok) {
                        toast.success(res.message ?? "Supprimée.");
                        router.refresh();
                      } else toast.error(res.error);
                    }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Aucune marque" description="Ajoutez les marques présentes en boutique." />
      )}
      {editing ? (
        <BrandDialog
          key={editing === "new" ? "new" : editing.id}
          brand={editing === "new" ? null : editing}
          nextOrder={(brands.length + 1) * 10}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      ) : null}
    </>
  );
}

function BrandDialog({ brand, nextOrder, onClose, onSaved }: { brand: Brand | null; nextOrder: number; onClose: () => void; onSaved: () => void }) {
  const form = useForm({
    resolver: zodResolver(brandSchema),
    defaultValues: {
      name: brand?.name ?? "",
      slug: brand?.slug ?? "",
      logo_url: brand?.logo_url ?? "",
      cover_url: brand?.cover_url ?? "",
      description: brand?.description ?? "",
      website_url: brand?.website_url ?? "",
      is_active: brand?.is_active ?? true,
      is_featured: brand?.is_featured ?? false,
      sort_order: brand?.sort_order ?? nextOrder,
    },
  });
  useAutoSlug(form, !brand);
  const f = form as unknown as UseFormReturn<FieldValues>;
  const submit = form.handleSubmit(async (values) => handleResult(await saveBrand(brand?.id ?? null, values), f, onSaved));
  return (
    <FormDialog open onOpenChange={(o) => !o && onClose()} title={brand ? "Modifier la marque" : "Nouvelle marque"} onSubmit={submit} submitting={form.formState.isSubmitting}>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Nom *" htmlFor="b-name" error={fe(f, "name")}>
          <Input id="b-name" {...form.register("name")} />
        </Field>
        <Field label="Slug *" htmlFor="b-slug" error={fe(f, "slug")}>
          <Input id="b-slug" {...form.register("slug")} />
        </Field>
        <Field label="Site web (facultatif)" htmlFor="b-web" error={fe(f, "website_url")}>
          <Input id="b-web" placeholder="https://" {...form.register("website_url")} />
        </Field>
        <Field label="Ordre d’affichage" htmlFor="b-sort" error={fe(f, "sort_order")}>
          <Input id="b-sort" type="number" {...form.register("sort_order")} />
        </Field>
      </div>
      <Field label="Description" htmlFor="b-desc" error={fe(f, "description")}>
        <Textarea id="b-desc" rows={3} {...form.register("description")} />
      </Field>
      <Controller
        control={form.control}
        name="logo_url"
        render={({ field }) => (
          <Field label="Logo">
            <ImageField value={field.value as string} onChange={field.onChange} folder="brands" aspect="aspect-[3/1]" contain label="Logo" />
          </Field>
        )}
      />
      <div className="grid gap-3 md:grid-cols-2">
        <ToggleField form={form} name="is_active" label="Active (visible)" />
        <ToggleField form={form} name="is_featured" label="Afficher sur l’accueil" />
      </div>
    </FormDialog>
  );
}

/* -------------------------------------------------------------------------- */
/* Collections                                                                */
/* -------------------------------------------------------------------------- */

export function CollectionsManager({
  collections,
  links,
  products,
}: {
  collections: Collection[];
  links: Record<string, string[]>;
  products: ProductOption[];
}) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<Collection | "new" | null>(null);
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setEditing("new")}>
          <Plus /> Nouvelle collection
        </Button>
      </div>
      {collections.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {collections.map((c) => (
            <li key={c.id} className="flex flex-col border border-line bg-white">
              <div className="relative aspect-[16/9] bg-sand">
                <SmartImage src={c.image_url} alt={c.name} fill sizes="400px" className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-stone">
                      {(links[c.id] ?? []).length} produit(s) · /collections/{c.slug}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <StatusPill tone={c.is_active ? "green" : "neutral"}>{c.is_active ? "Active" : "Masquée"}</StatusPill>
                    {c.is_featured ? <StatusPill tone="amber">Accueil</StatusPill> : null}
                  </div>
                </div>
                <div className="mt-auto flex justify-end gap-1 pt-4">
                  <Button variant="ghost" size="sm" onClick={() => setEditing(c)}>
                    <Pencil /> Modifier
                  </Button>
                  <ConfirmButton
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Supprimer ${c.name}`}
                    title={`Supprimer « ${c.name} » ?`}
                    description="Les produits ne sont pas supprimés, seulement retirés de la collection."
                    onConfirm={async () => {
                      const res = await deleteCollection(c.id);
                      if (res.ok) {
                        toast.success(res.message ?? "Supprimée.");
                        router.refresh();
                      } else toast.error(res.error);
                    }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Aucune collection" description="Créez des sélections : Nouvelle collection, Solaire, Élégance…" />
      )}
      {editing ? (
        <CollectionDialog
          key={editing === "new" ? "new" : editing.id}
          collection={editing === "new" ? null : editing}
          productIds={editing === "new" ? [] : (links[editing.id] ?? [])}
          products={products}
          nextOrder={(collections.length + 1) * 10}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      ) : null}
    </>
  );
}

function CollectionDialog({
  collection,
  productIds,
  products,
  nextOrder,
  onClose,
  onSaved,
}: {
  collection: Collection | null;
  productIds: string[];
  products: ProductOption[];
  nextOrder: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const form = useForm({
    resolver: zodResolver(collectionSchema),
    defaultValues: {
      name: collection?.name ?? "",
      slug: collection?.slug ?? "",
      eyebrow: collection?.eyebrow ?? "",
      description: collection?.description ?? "",
      image_url: collection?.image_url ?? "",
      is_active: collection?.is_active ?? true,
      is_featured: collection?.is_featured ?? false,
      sort_order: collection?.sort_order ?? nextOrder,
      seo_title: collection?.seo_title ?? "",
      seo_description: collection?.seo_description ?? "",
      product_ids: productIds,
    },
  });
  useAutoSlug(form, !collection);
  const f = form as unknown as UseFormReturn<FieldValues>;
  const submit = form.handleSubmit(async (values) => handleResult(await saveCollection(collection?.id ?? null, values), f, onSaved));
  return (
    <FormDialog open wide onOpenChange={(o) => !o && onClose()} title={collection ? "Modifier la collection" : "Nouvelle collection"} onSubmit={submit} submitting={form.formState.isSubmitting}>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Nom *" htmlFor="col-name" error={fe(f, "name")}>
          <Input id="col-name" {...form.register("name")} />
        </Field>
        <Field label="Slug *" htmlFor="col-slug" error={fe(f, "slug")}>
          <Input id="col-slug" {...form.register("slug")} />
        </Field>
        <Field label="Sur-titre" htmlFor="col-eyebrow" hint="Ex. « Saison 2026 », « Été »." error={fe(f, "eyebrow")}>
          <Input id="col-eyebrow" {...form.register("eyebrow")} />
        </Field>
        <Field label="Ordre d’affichage" htmlFor="col-sort" error={fe(f, "sort_order")}>
          <Input id="col-sort" type="number" {...form.register("sort_order")} />
        </Field>
      </div>
      <Field label="Description" htmlFor="col-desc" error={fe(f, "description")}>
        <Textarea id="col-desc" rows={3} {...form.register("description")} />
      </Field>
      <Controller
        control={form.control}
        name="image_url"
        render={({ field }) => (
          <Field label="Image de couverture">
            <ImageField value={field.value as string} onChange={field.onChange} folder="collections" aspect="aspect-[16/7]" />
          </Field>
        )}
      />
      <div className="grid gap-3 md:grid-cols-2">
        <ToggleField form={form} name="is_active" label="Active (visible)" />
        <ToggleField form={form} name="is_featured" label="Mise en avant sur l’accueil" />
      </div>
      <Controller
        control={form.control}
        name="product_ids"
        render={({ field }) => <ProductPicker products={products} value={(field.value as string[]) ?? []} onChange={field.onChange} />}
      />
    </FormDialog>
  );
}

/** Searchable multi-select list of products (order of selection is kept). */
export function ProductPicker({ products, value, onChange, label = "Produits de la collection" }: { products: ProductOption[]; value: string[]; onChange: (ids: string[]) => void; label?: string }) {
  const [q, setQ] = React.useState("");
  const term = q.trim().toLowerCase();
  const filtered = term ? products.filter((p) => `${p.name} ${p.reference}`.toLowerCase().includes(term)) : products;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="label-xs text-ink/80">{label}</p>
        <span className="text-xs text-stone">{value.length} sélectionné(s)</span>
      </div>
      <label className="relative block">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-stone" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un produit…" className="h-10 ps-9" aria-label="Rechercher un produit" />
      </label>
      <ul className="mt-2 max-h-64 divide-y divide-line overflow-y-auto border border-line">
        {filtered.map((p) => {
          const checked = value.includes(p.id);
          return (
            <li key={p.id}>
              <label className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-paper">
                <Checkbox checked={checked} onCheckedChange={(v) => onChange(v ? [...value, p.id] : value.filter((x) => x !== p.id))} />
                <span className="relative size-9 shrink-0 overflow-hidden bg-sand">
                  <SmartImage src={p.image} alt="" fill sizes="36px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1 truncate">
                  {p.name} <span className="text-xs text-stone">— {p.reference}</span>
                </span>
                {!p.is_published ? <StatusPill tone="neutral">Brouillon</StatusPill> : null}
              </label>
            </li>
          );
        })}
        {filtered.length === 0 ? <li className="px-3 py-6 text-center text-sm text-stone">Aucun produit trouvé.</li> : null}
      </ul>
    </div>
  );
}
