import type {
  Brand,
  Category,
  Collection,
  ProductCard,
  ProductDetail,
  ProductImage,
  ProductVariant,
  SiteSettings,
} from "@/types/models";

type Row = Record<string, unknown>;

const num = (v: unknown, fallback = 0) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const numOrNull = (v: unknown) => (v === null || v === undefined || v === "" ? null : num(v));
const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
const strOrNull = (v: unknown) => (typeof v === "string" && v.length > 0 ? v : null);
const bool = (v: unknown) => v === true;

export const PRODUCT_CARD_SELECT =
  "id,name,slug,reference,price,discount_price,effective_price,stock_status,is_new,is_bestseller,is_featured,created_at,frame_shape,lens_width,bridge_width,temple_length,gender,tryon_image_url,brand:brands(name,slug),images:product_images(url,alt,sort_order,is_primary)";

export const PRODUCT_DETAIL_SELECT =
  "*,brand:brands(id,name,slug,logo_url),category:categories(id,name,slug),images:product_images(*),variants:product_variants(*)";

export function sortImages<T extends { sort_order: number; is_primary: boolean }>(images: T[]): T[] {
  return [...images].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);
}

function one(v: unknown): Row | null {
  if (Array.isArray(v)) return (v[0] as Row) ?? null;
  return (v as Row) ?? null;
}

export function mapProductCard(row: Row): ProductCard {
  const brand = one(row.brand);
  const images = Array.isArray(row.images) ? (row.images as Row[]) : [];
  return {
    id: str(row.id),
    name: str(row.name),
    slug: str(row.slug),
    reference: str(row.reference),
    price: num(row.price),
    discount_price: numOrNull(row.discount_price),
    effective_price: num(row.effective_price ?? row.price),
    stock_status: (str(row.stock_status) || "in_stock") as ProductCard["stock_status"],
    is_new: bool(row.is_new),
    is_bestseller: bool(row.is_bestseller),
    is_featured: bool(row.is_featured),
    created_at: str(row.created_at),
    frame_shape: strOrNull(row.frame_shape),
    lens_width: numOrNull(row.lens_width),
    bridge_width: numOrNull(row.bridge_width),
    temple_length: numOrNull(row.temple_length),
    gender: (strOrNull(row.gender) as ProductCard["gender"]) ?? null,
    tryon_image_url: strOrNull(row.tryon_image_url),
    brand: brand ? { name: str(brand.name), slug: str(brand.slug) } : null,
    images: sortImages(
      images.map((i) => ({
        url: str(i.url),
        alt: strOrNull(i.alt),
        sort_order: num(i.sort_order),
        is_primary: bool(i.is_primary),
      })),
    ),
  };
}

export function mapImage(i: Row): ProductImage {
  return {
    id: str(i.id),
    url: str(i.url),
    alt: strOrNull(i.alt),
    sort_order: num(i.sort_order),
    is_primary: bool(i.is_primary),
    width: numOrNull(i.width),
    height: numOrNull(i.height),
    storage_path: strOrNull(i.storage_path),
  };
}

export function mapVariant(v: Row): ProductVariant {
  return {
    id: str(v.id),
    color_name: str(v.color_name),
    color_hex: strOrNull(v.color_hex),
    sku: strOrNull(v.sku),
    stock_status: (str(v.stock_status) || "in_stock") as ProductVariant["stock_status"],
    price_override: numOrNull(v.price_override),
    image_id: strOrNull(v.image_id),
    sort_order: num(v.sort_order),
  };
}

export function mapProductDetail(row: Row): ProductDetail {
  const card = mapProductCard({ ...row, images: [] });
  const brand = one(row.brand);
  const category = one(row.category);
  const images = Array.isArray(row.images) ? (row.images as Row[]).map(mapImage) : [];
  const variants = Array.isArray(row.variants) ? (row.variants as Row[]).map(mapVariant) : [];
  return {
    ...card,
    images: sortImages(images),
    description: strOrNull(row.description),
    gender: (str(row.gender) || "unisexe") as ProductDetail["gender"],
    frame_shape: strOrNull(row.frame_shape),
    frame_material: strOrNull(row.frame_material),
    frame_color: strOrNull(row.frame_color),
    lens_type: strOrNull(row.lens_type),
    frame_width: numOrNull(row.frame_width),
    lens_width: numOrNull(row.lens_width),
    bridge_width: numOrNull(row.bridge_width),
    temple_length: numOrNull(row.temple_length),
    seo_title: strOrNull(row.seo_title),
    seo_description: strOrNull(row.seo_description),
    updated_at: str(row.updated_at),
    category: category ? { id: str(category.id), name: str(category.name), slug: str(category.slug) } : null,
    brand_full: brand
      ? { id: str(brand.id), name: str(brand.name), slug: str(brand.slug), logo_url: strOrNull(brand.logo_url) }
      : null,
    variants: variants.sort((a, b) => a.sort_order - b.sort_order),
    tryon_image_url: strOrNull(row.tryon_image_url),
  };
}

export function mapCategory(r: Row): Category {
  return {
    id: str(r.id),
    name: str(r.name),
    slug: str(r.slug),
    description: strOrNull(r.description),
    image_url: strOrNull(r.image_url),
    parent_id: strOrNull(r.parent_id),
    sort_order: num(r.sort_order),
    is_active: bool(r.is_active),
    show_in_menu: r.show_in_menu !== false,
    seo_title: strOrNull(r.seo_title),
    seo_description: strOrNull(r.seo_description),
  };
}

export function mapBrand(r: Row): Brand {
  return {
    id: str(r.id),
    name: str(r.name),
    slug: str(r.slug),
    logo_url: strOrNull(r.logo_url),
    cover_url: strOrNull(r.cover_url),
    description: strOrNull(r.description),
    website_url: strOrNull(r.website_url),
    is_active: bool(r.is_active),
    is_featured: bool(r.is_featured),
    sort_order: num(r.sort_order),
  };
}

export function mapCollection(r: Row): Collection {
  return {
    id: str(r.id),
    name: str(r.name),
    slug: str(r.slug),
    eyebrow: strOrNull(r.eyebrow),
    description: strOrNull(r.description),
    image_url: strOrNull(r.image_url),
    is_active: bool(r.is_active),
    is_featured: bool(r.is_featured),
    sort_order: num(r.sort_order),
    seo_title: strOrNull(r.seo_title),
    seo_description: strOrNull(r.seo_description),
  };
}

export const DEFAULT_SETTINGS: SiteSettings = {
  store_name: "Votre opticien",
  tagline: null,
  logo_url: null,
  address: null,
  city: null,
  postal_code: null,
  country: null,
  phone: null,
  whatsapp: null,
  email: null,
  opening_hours: [],
  socials: {},
  google_maps_url: null,
  google_maps_embed_url: null,
  currency: "TND",
  default_locale: "fr",
  theme: {},
  seo_title: null,
  seo_description: null,
  about_content: {},
  demo_notice: false,
};

export function mapSettings(r: Row | null): SiteSettings {
  if (!r) return DEFAULT_SETTINGS;
  const obj = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
  const hours = Array.isArray(r.opening_hours)
    ? (r.opening_hours as Row[]).map((h) => ({ day: str(h.day), hours: str(h.hours) }))
    : [];
  return {
    store_name: str(r.store_name) || DEFAULT_SETTINGS.store_name,
    tagline: strOrNull(r.tagline),
    logo_url: strOrNull(r.logo_url),
    address: strOrNull(r.address),
    city: strOrNull(r.city),
    postal_code: strOrNull(r.postal_code),
    country: strOrNull(r.country),
    phone: strOrNull(r.phone),
    whatsapp: strOrNull(r.whatsapp),
    email: strOrNull(r.email),
    opening_hours: hours,
    socials: obj(r.socials) as SiteSettings["socials"],
    google_maps_url: strOrNull(r.google_maps_url),
    google_maps_embed_url: strOrNull(r.google_maps_embed_url),
    currency: str(r.currency) || "TND",
    default_locale: str(r.default_locale) || "fr",
    theme: obj(r.theme) as SiteSettings["theme"],
    seo_title: strOrNull(r.seo_title),
    seo_description: strOrNull(r.seo_description),
    about_content: obj(r.about_content) as SiteSettings["about_content"],
    demo_notice: r.demo_notice === true,
  };
}
