export type StockStatus = "in_stock" | "low_stock" | "out_of_stock" | "on_order";
export type Gender = "homme" | "femme" | "enfant" | "unisexe";
export type RequestStatus = "new" | "contacted" | "completed";
export type AdminRole = "owner" | "admin" | "editor";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id: string | null;
  sort_order: number;
  is_active: boolean;
  show_in_menu: boolean;
  seo_title: string | null;
  seo_description: string | null;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  cover_url: string | null;
  description: string | null;
  website_url: string | null;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  eyebrow: string | null;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string | null;
  sort_order: number;
  is_primary: boolean;
  width: number | null;
  height: number | null;
  storage_path: string | null;
}

export interface ProductVariant {
  id: string;
  color_name: string;
  color_hex: string | null;
  sku: string | null;
  stock_status: StockStatus;
  price_override: number | null;
  image_id: string | null;
  sort_order: number;
}

export interface ProductCard {
  id: string;
  name: string;
  slug: string;
  reference: string;
  price: number;
  discount_price: number | null;
  effective_price: number;
  stock_status: StockStatus;
  is_new: boolean;
  is_bestseller: boolean;
  is_featured: boolean;
  created_at: string;
  frame_shape: string | null;
  lens_width: number | null;
  bridge_width: number | null;
  temple_length: number | null;
  gender: Gender | null;
  /** Transparent try-on cut-out, when the frame has one. */
  tryon_image_url: string | null;
  brand: { name: string; slug: string } | null;
  images: Pick<ProductImage, "url" | "alt" | "sort_order" | "is_primary">[];
}

export interface ProductDetail extends Omit<ProductCard, "images"> {
  images: ProductImage[];
  description: string | null;
  gender: Gender;
  frame_material: string | null;
  frame_color: string | null;
  lens_type: string | null;
  frame_width: number | null;
  seo_title: string | null;
  seo_description: string | null;
  updated_at: string;
  category: Pick<Category, "id" | "name" | "slug"> | null;
  brand_full: Pick<Brand, "id" | "name" | "slug" | "logo_url"> | null;
  variants: ProductVariant[];
  /** Transparent try-on cut-out (1280 x 480, lens centres at x=380/900, y=232). */
  tryon_image_url: string | null;
}

export interface OpeningHour {
  day: string;
  hours: string;
}

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  youtube?: string;
  pinterest?: string;
}

export interface ThemeColors {
  background?: string;
  surface?: string;
  text?: string;
  muted?: string;
  accent?: string;
  border?: string;
}

export interface AboutContent {
  title?: string;
  intro?: string;
  body?: string;
  image_url?: string;
  values?: { title: string; body: string }[];
}

export interface SiteSettings {
  store_name: string;
  tagline: string | null;
  logo_url: string | null;
  address: string | null;
  city: string | null;
  postal_code: string | null;
  country: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  opening_hours: OpeningHour[];
  socials: SocialLinks;
  google_maps_url: string | null;
  google_maps_embed_url: string | null;
  currency: string;
  default_locale: string;
  theme: ThemeColors;
  seo_title: string | null;
  seo_description: string | null;
  about_content: AboutContent;
  demo_notice: boolean;
}

export interface CatalogFacets {
  shapes: string[];
  colors: string[];
  materials: string[];
  min_price: number;
  max_price: number;
}

export type CatalogSort = "newest" | "price_asc" | "price_desc" | "popular";

export interface CatalogFilters {
  q: string;
  categories: string[];
  brands: string[];
  shapes: string[];
  colors: string[];
  genders: Gender[];
  availability: StockStatus[];
  isNew: boolean;
  minPrice: number | null;
  maxPrice: number | null;
  sort: CatalogSort;
  page: number;
}

export interface CatalogResult {
  products: ProductCard[];
  total: number;
  pageSize: number;
  page: number;
}

export interface ContactRequest {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  subject: string;
  message: string;
  product_id: string | null;
  product_name: string | null;
  product_ref: string | null;
  source: string;
  status: RequestStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
  contacted_at: string | null;
  completed_at: string | null;
}
