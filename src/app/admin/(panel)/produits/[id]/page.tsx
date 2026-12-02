import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { getProductForEdit, listTaxonomy } from "@/lib/admin/queries";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ProductForm, type ProductFormInitial } from "@/features/admin/product-form";

export const metadata: Metadata = { title: "Modifier le produit" };

export default async function EditProductPage(props: PageProps<"/admin/produits/[id]">) {
  const { id } = await props.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await requireAdmin();
  const [product, taxonomy] = await Promise.all([getProductForEdit(supabase, id), listTaxonomy(supabase)]);
  if (!product) notFound();

  const p = product as Record<string, unknown>;
  const str = (k: string) => (p[k] == null ? "" : String(p[k]));
  const initial: ProductFormInitial = {
    id: product.id,
    slug: str("slug"),
    name: str("name"),
    reference: str("reference"),
    brand_id: str("brand_id"),
    category_id: str("category_id"),
    description: str("description"),
    price: str("price"),
    discount_price: str("discount_price"),
    gender: (str("gender") || "unisexe") as ProductFormInitial["gender"],
    frame_shape: str("frame_shape"),
    frame_material: str("frame_material"),
    frame_color: str("frame_color"),
    lens_type: str("lens_type"),
    frame_width: str("frame_width"),
    lens_width: str("lens_width"),
    bridge_width: str("bridge_width"),
    temple_length: str("temple_length"),
    tryon_image_url: str("tryon_image_url"),
    stock_status: (str("stock_status") || "in_stock") as ProductFormInitial["stock_status"],
    is_published: p.is_published === true,
    is_featured: p.is_featured === true,
    is_new: p.is_new === true,
    is_bestseller: p.is_bestseller === true,
    seo_title: str("seo_title"),
    seo_description: str("seo_description"),
    images: product.images.map((img) => ({
      id: img.id,
      url: img.url,
      storage_path: img.storage_path,
      alt: img.alt,
      width: img.width,
      height: img.height,
    })),
    variants: product.variants.map((v) => ({
      id: v.id,
      color_name: v.color_name,
      color_hex: v.color_hex ?? "#171717",
      sku: v.sku ?? "",
      stock_status: v.stock_status,
      price_override: v.price_override == null ? "" : String(v.price_override),
      image_index: v.image_id ? Math.max(-1, product.images.findIndex((img) => img.id === v.image_id)) : null,
    })).map((v) => ({ ...v, image_index: v.image_index === -1 ? null : v.image_index })),
    collection_ids: product.collection_ids,
  };

  return (
    <>
      <AdminPageHeader title={initial.name || "Produit"} description={`Référence ${initial.reference}`} back={{ href: "/admin/produits", label: "Produits" }} />
      <ProductForm initial={initial} categories={taxonomy.categories} brands={taxonomy.brands} collections={taxonomy.collections} />
    </>
  );
}
