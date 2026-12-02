"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ExternalLink, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageField } from "@/components/admin/image-field";
import { Checkbox, Field, Input, NativeSelect, Textarea } from "@/components/ui/form-controls";
import { AdminCard, ConfirmButton, Toggle } from "@/components/admin/ui";
import { productSchema, type ProductFormInput, type ProductFormValues } from "@/lib/validation/admin";
import { slugify } from "@/lib/utils";
import { t } from "@/i18n";
import type { Brand, Category, Collection } from "@/types/models";
import { ProductImagesManager, type EditableImage } from "./product-images";
import { deleteProduct, saveProduct } from "./actions/products";

const SHAPES = ["Rectangulaire", "Carrée", "Ronde", "Ovale", "Panto", "Papillon", "Œil de chat", "Pilote", "Masque", "Hexagonale", "Géométrique"];
const MATERIALS = ["Acétate", "Métal", "Titane", "Acier inoxydable", "Nylon", "TR90", "Bois", "Corne", "Mixte"];

export interface ProductFormInitial extends Partial<ProductFormInput> {
  id?: string;
  slug?: string;
  images?: (ProductFormInput["images"][number] & { id?: string | null })[];
}

export function ProductForm({
  initial,
  categories,
  brands,
  collections,
}: {
  initial: ProductFormInitial | null;
  categories: Category[];
  brands: Brand[];
  collections: Collection[];
}) {
  const router = useRouter();
  const productId = initial?.id ?? null;
  const [slugTouched, setSlugTouched] = React.useState(!!productId);
  const [images, setImages] = React.useState<EditableImage[]>(
    (initial?.images ?? []).map((img, i) => ({ ...img, key: img.id ?? `${img.url}-${i}` })),
  );

  const form = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      slug: "",
      reference: "",
      brand_id: "",
      category_id: "",
      description: "",
      price: "",
      discount_price: "",
      gender: "unisexe",
      frame_shape: "",
      frame_material: "",
      frame_color: "",
      lens_type: "",
      frame_width: "",
      lens_width: "",
      bridge_width: "",
      temple_length: "",
      tryon_image_url: "",
      stock_status: "in_stock",
      is_published: false,
      is_featured: false,
      is_new: true,
      is_bestseller: false,
      seo_title: "",
      seo_description: "",
      images: [],
      variants: [],
      collection_ids: [],
      ...stripNulls(initial ?? {}),
    },
  });
  const { register, control, handleSubmit, formState, setValue, setError } = form;
  const errors = formState.errors;
  const variants = useFieldArray({ control, name: "variants" });
  const name = useWatch({ control, name: "name" });
  const slugValue = useWatch({ control, name: "slug" });

  React.useEffect(() => {
    if (!slugTouched) setValue("slug", slugify(name ?? ""), { shouldValidate: false });
  }, [name, slugTouched, setValue]);

  React.useEffect(() => {
    setValue(
      "images",
      images.map((i) => ({ id: i.id ?? null, url: i.url, storage_path: i.storage_path ?? null, alt: i.alt ?? null, width: i.width ?? null, height: i.height ?? null })),
    );
  }, [images, setValue]);

  const onSubmit = handleSubmit(
    async (values) => {
      const res = await saveProduct(productId, values);
      if (!res.ok) {
        toast.error(res.error);
        for (const [key, message] of Object.entries(res.fieldErrors ?? {})) setError(key as keyof ProductFormInput, { message });
        return;
      }
      toast.success(res.message ?? "Enregistré.");
      if (!productId && res.data) router.replace(`/admin/produits/${res.data.id}`);
      else router.refresh();
    },
    () => toast.error("Merci de corriger les champs signalés."),
  );

  const err = (path: string) => {
    const parts = path.split(".");
    let cur: unknown = errors;
    for (const p of parts) cur = (cur as Record<string, unknown> | undefined)?.[p];
    return (cur as { message?: string } | undefined)?.message;
  };

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <AdminCard title="Informations générales">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Nom du produit *" htmlFor="name" error={err("name")} className="md:col-span-2">
              <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
            </Field>
            <Field label="Slug (URL) *" htmlFor="slug" error={err("slug")} hint={`/produit/${slugValue || "…"}`}>
              <Input
                id="slug"
                {...register("slug", { onChange: () => setSlugTouched(true) })}
                aria-invalid={!!errors.slug}
              />
            </Field>
            <Field label="Référence *" htmlFor="reference" error={err("reference")}>
              <Input id="reference" {...register("reference")} aria-invalid={!!errors.reference} />
            </Field>
            <Field label="Description" htmlFor="description" error={err("description")} className="md:col-span-2">
              <Textarea id="description" rows={6} {...register("description")} />
            </Field>
          </div>
        </AdminCard>

        <AdminCard title="Prix">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Prix *" htmlFor="price" error={err("price")}>
              <Input id="price" inputMode="decimal" {...register("price")} aria-invalid={!!errors.price} />
            </Field>
            <Field label="Prix remisé (facultatif)" htmlFor="discount_price" error={err("discount_price")}>
              <Input id="discount_price" inputMode="decimal" {...register("discount_price")} aria-invalid={!!errors.discount_price} />
            </Field>
          </div>
        </AdminCard>

        <AdminCard title="Images" description="Glissez vos photos produit ; elles sont envoyées dans Supabase Storage.">
          <ProductImagesManager images={images} onChange={setImages} productName={name || "Produit"} />
          {err("images") ? <p className="mt-2 text-sm text-danger">{err("images")}</p> : null}
        </AdminCard>

        <AdminCard title="Caractéristiques">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Forme" htmlFor="frame_shape" error={err("frame_shape")}>
              <Input id="frame_shape" list="shapes" {...register("frame_shape")} />
              <datalist id="shapes">
                {SHAPES.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </Field>
            <Field label="Matière" htmlFor="frame_material" error={err("frame_material")}>
              <Input id="frame_material" list="materials" {...register("frame_material")} />
              <datalist id="materials">
                {MATERIALS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </Field>
            <Field label="Couleur principale" htmlFor="frame_color" error={err("frame_color")} hint="Utilisée pour le filtre « Couleur ».">
              <Input id="frame_color" {...register("frame_color")} />
            </Field>
            <Field label="Type de verres" htmlFor="lens_type" error={err("lens_type")}>
              <Input id="lens_type" placeholder="Verres correcteurs, solaires polarisés…" {...register("lens_type")} />
            </Field>
          </div>
        </AdminCard>

        <AdminCard title="Dimensions (mm)">
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            <Field label="Largeur totale" htmlFor="frame_width" error={err("frame_width")}>
              <Input id="frame_width" inputMode="numeric" {...register("frame_width")} />
            </Field>
            <Field label="Largeur verre" htmlFor="lens_width" error={err("lens_width")}>
              <Input id="lens_width" inputMode="numeric" {...register("lens_width")} />
            </Field>
            <Field label="Pont" htmlFor="bridge_width" error={err("bridge_width")}>
              <Input id="bridge_width" inputMode="numeric" {...register("bridge_width")} />
            </Field>
            <Field label="Branches" htmlFor="temple_length" error={err("temple_length")}>
              <Input id="temple_length" inputMode="numeric" {...register("temple_length")} />
            </Field>
          </div>
        </AdminCard>

        <AdminCard
          title="Essayage virtuel"
          description="Optionnel : une photo de face de la monture seule, détourée sur fond transparent (PNG), branches repliées, verres centrés. Sans image, l’essayage dessine la monture d’après sa forme et sa couleur."
        >
          <Controller
            control={control}
            name="tryon_image_url"
            render={({ field }) => (
              <div className="max-w-md">
                <ImageField value={field.value as string} onChange={(v) => field.onChange(v ?? "")} folder="products" aspect="aspect-[8/3]" contain label="Monture détourée (PNG transparent)" />
              </div>
            )}
          />
        </AdminCard>

        <AdminCard
          title="Coloris"
          description="Variantes de couleur affichées sur la fiche produit."
          actions={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => variants.append({ color_name: "", color_hex: "#171717", sku: "", stock_status: "in_stock", price_override: "", image_index: null })}
            >
              <Plus /> Ajouter
            </Button>
          }
        >
          {variants.fields.length ? (
            <ul className="space-y-4">
              {variants.fields.map((field, i) => (
                <li key={field.id} className="grid items-end gap-3 border border-line p-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label="Nom *" htmlFor={`v-${i}-name`} error={err(`variants.${i}.color_name`)}>
                    <Input id={`v-${i}-name`} {...register(`variants.${i}.color_name`)} />
                  </Field>
                  <Field label="Teinte" htmlFor={`v-${i}-hex`} error={err(`variants.${i}.color_hex`)}>
                    <Input id={`v-${i}-hex`} type="color" className="h-11 p-1" {...register(`variants.${i}.color_hex`)} />
                  </Field>
                  <Field label="SKU" htmlFor={`v-${i}-sku`} error={err(`variants.${i}.sku`)}>
                    <Input id={`v-${i}-sku`} {...register(`variants.${i}.sku`)} />
                  </Field>
                  <Field label="Disponibilité" htmlFor={`v-${i}-stock`}>
                    <NativeSelect id={`v-${i}-stock`} {...register(`variants.${i}.stock_status`)}>
                      {(Object.keys(t.stock) as (keyof typeof t.stock)[]).map((s) => (
                        <option key={s} value={s}>
                          {t.stock[s]}
                        </option>
                      ))}
                    </NativeSelect>
                  </Field>
                  <Field label="Prix spécifique" htmlFor={`v-${i}-price`} error={err(`variants.${i}.price_override`)}>
                    <Input id={`v-${i}-price`} inputMode="decimal" {...register(`variants.${i}.price_override`)} />
                  </Field>
                  <Field label="Image" htmlFor={`v-${i}-img`}>
                    <Controller
                      control={control}
                      name={`variants.${i}.image_index`}
                      render={({ field: f }) => (
                        <NativeSelect
                          id={`v-${i}-img`}
                          value={f.value == null ? "" : String(f.value)}
                          onChange={(e) => f.onChange(e.target.value === "" ? null : Number(e.target.value))}
                        >
                          <option value="">—</option>
                          {images.map((_, j) => (
                            <option key={j} value={j}>
                              Image {j + 1}
                            </option>
                          ))}
                        </NativeSelect>
                      )}
                    />
                  </Field>
                  <Button type="button" variant="ghost" size="icon" onClick={() => variants.remove(i)} aria-label="Retirer le coloris">
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-stone">Aucun coloris. Ajoutez-en pour proposer plusieurs teintes.</p>
          )}
        </AdminCard>

        <AdminCard title="Référencement (SEO)" description="Facultatif : par défaut le nom et la description sont utilisés.">
          <div className="grid gap-5">
            <Field label="Titre SEO" htmlFor="seo_title" error={err("seo_title")} hint="70 caractères maximum.">
              <Input id="seo_title" {...register("seo_title")} />
            </Field>
            <Field label="Description SEO" htmlFor="seo_description" error={err("seo_description")} hint="170 caractères maximum.">
              <Textarea id="seo_description" rows={3} {...register("seo_description")} />
            </Field>
          </div>
        </AdminCard>
      </div>

      <aside className="space-y-6">
        <div className="sticky top-4 z-10 space-y-6 xl:top-6">
          <AdminCard title="Publication">
            <div className="space-y-4">
              {(
                [
                  ["is_published", "Publié sur le site"],
                  ["is_featured", "Mis en avant"],
                  ["is_new", "Nouveauté"],
                  ["is_bestseller", "Best-seller"],
                ] as const
              ).map(([key, label]) => (
                <Controller
                  key={key}
                  control={control}
                  name={key}
                  render={({ field }) => (
                    <label className="flex items-center justify-between gap-4 text-sm">
                      {label}
                      <Toggle checked={!!field.value} onChange={field.onChange} label={label} />
                    </label>
                  )}
                />
              ))}
            </div>
            <div className="mt-6 grid gap-2">
              <Button type="submit" disabled={formState.isSubmitting}>
                {formState.isSubmitting ? <Loader2 className="animate-spin" /> : null}
                {productId ? "Enregistrer" : "Créer le produit"}
              </Button>
              {productId && initial?.slug ? (
                <Button asChild variant="ghost" size="sm">
                  <Link href={`/produit/${initial.slug}`} target="_blank">
                    <ExternalLink /> Voir sur le site
                  </Link>
                </Button>
              ) : null}
            </div>
          </AdminCard>

          <AdminCard title="Organisation">
            <div className="grid gap-5">
              <Field label="Catégorie" htmlFor="category_id">
                <NativeSelect id="category_id" {...register("category_id")}>
                  <option value="">— Aucune —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field label="Marque" htmlFor="brand_id">
                <NativeSelect id="brand_id" {...register("brand_id")}>
                  <option value="">— Aucune —</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field label="Genre" htmlFor="gender">
                <NativeSelect id="gender" {...register("gender")}>
                  {(Object.keys(t.gender) as (keyof typeof t.gender)[]).map((g) => (
                    <option key={g} value={g}>
                      {t.gender[g]}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field label="Disponibilité" htmlFor="stock_status">
                <NativeSelect id="stock_status" {...register("stock_status")}>
                  {(Object.keys(t.stock) as (keyof typeof t.stock)[]).map((s) => (
                    <option key={s} value={s}>
                      {t.stock[s]}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            </div>
          </AdminCard>

          <AdminCard title="Collections">
            {collections.length ? (
              <Controller
                control={control}
                name="collection_ids"
                render={({ field }) => (
                  <ul className="space-y-2.5">
                    {collections.map((c) => {
                      const checked = (field.value ?? []).includes(c.id);
                      return (
                        <li key={c.id}>
                          <label className="flex items-center gap-3 text-sm">
                            <Checkbox
                              checked={checked}
                              onCheckedChange={(v) =>
                                field.onChange(v ? [...(field.value ?? []), c.id] : (field.value ?? []).filter((x) => x !== c.id))
                              }
                            />
                            {c.name}
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                )}
              />
            ) : (
              <p className="text-sm text-stone">
                Aucune collection. <Link href="/admin/collections" className="underline">Créer une collection</Link>
              </p>
            )}
          </AdminCard>

          {productId ? (
            <ConfirmButton
              variant="ghost"
              className="w-full text-danger"
              title="Supprimer ce produit ?"
              description="Le produit, ses images et ses coloris seront définitivement supprimés."
              onConfirm={async () => {
                const res = await deleteProduct(productId);
                if (res.ok) {
                  toast.success(res.message ?? "Supprimé.");
                  router.replace("/admin/produits");
                } else toast.error(res.error);
              }}
            >
              <Trash2 /> Supprimer le produit
            </ConfirmButton>
          ) : null}
        </div>
      </aside>
    </form>
  );
}

function stripNulls<T extends object>(obj: T): T {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, v === null ? "" : v])) as T;
}
