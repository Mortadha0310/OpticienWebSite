import { z } from "zod";

const slug = z
  .string()
  .trim()
  .min(1, "Slug requis.")
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Uniquement minuscules, chiffres et tirets (ex. lunettes-de-vue).");

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `${max} caractères maximum.`)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

const optionalUrl = z
  .string()
  .trim()
  .max(1000)
  .optional()
  .nullable()
  .refine((v) => !v || /^https?:\/\//i.test(v) || v.startsWith("/"), "URL invalide (https://…).")
  .transform((v) => (v ? v : null));

const optionalInt = (min: number, max: number) =>
  z
    .union([z.number(), z.string()])
    .optional()
    .nullable()
    .transform((v, ctx) => {
      if (v === null || v === undefined || v === "") return null;
      const n = Number(v);
      if (!Number.isInteger(n) || n < min || n > max) {
        ctx.addIssue({ code: "custom", message: `Entier entre ${min} et ${max}.` });
        return z.NEVER;
      }
      return n;
    });

const money = z.union([z.number(), z.string()]).transform((v, ctx) => {
  const n = typeof v === "number" ? v : Number(String(v).replace(",", "."));
  if (!Number.isFinite(n) || n < 0 || n > 1_000_000) {
    ctx.addIssue({ code: "custom", message: "Montant invalide." });
    return z.NEVER;
  }
  return Math.round(n * 100) / 100;
});

const optionalMoney = z
  .union([z.number(), z.string()])
  .optional()
  .nullable()
  .transform((v, ctx) => {
    if (v === null || v === undefined || v === "") return null;
    const n = typeof v === "number" ? v : Number(String(v).replace(",", "."));
    if (!Number.isFinite(n) || n < 0) {
      ctx.addIssue({ code: "custom", message: "Montant invalide." });
      return z.NEVER;
    }
    return Math.round(n * 100) / 100;
  });

const id = z.guid();
const optionalId = z
  .union([z.guid(), z.literal(""), z.null()])
  .optional()
  .transform((v) => (v ? v : null));

export const stockStatusSchema = z.enum(["in_stock", "low_stock", "out_of_stock", "on_order"]);
export const genderSchema = z.enum(["homme", "femme", "enfant", "unisexe"]);

export const productImageInput = z.object({
  id: z.guid().optional().nullable(),
  url: z.string().trim().min(1).max(1000),
  storage_path: z.string().max(500).optional().nullable(),
  alt: optionalText(200),
  width: z.number().int().positive().optional().nullable(),
  height: z.number().int().positive().optional().nullable(),
});

export const productVariantInput = z.object({
  id: z.guid().optional().nullable(),
  color_name: z.string().trim().min(1, "Nom du coloris requis.").max(80),
  color_hex: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Couleur hexadécimale (#000000).")
    .optional()
    .nullable()
    .or(z.literal(""))
    .transform((v) => (v ? v : null)),
  sku: optionalText(60),
  stock_status: stockStatusSchema,
  price_override: optionalMoney,
  image_index: z.number().int().min(0).optional().nullable(),
});

export const productSchema = z
  .object({
    name: z.string().trim().min(1, "Nom requis.").max(160),
    slug,
    reference: z.string().trim().min(1, "Référence requise.").max(60),
    brand_id: optionalId,
    category_id: optionalId,
    description: optionalText(5000),
    price: money,
    discount_price: optionalMoney,
    gender: genderSchema,
    frame_shape: optionalText(60),
    frame_material: optionalText(60),
    frame_color: optionalText(60),
    lens_type: optionalText(80),
    frame_width: optionalInt(1, 300),
    lens_width: optionalInt(1, 120),
    bridge_width: optionalInt(1, 60),
    temple_length: optionalInt(1, 200),
    tryon_image_url: optionalUrl,
    stock_status: stockStatusSchema,
    is_published: z.boolean(),
    is_featured: z.boolean(),
    is_new: z.boolean(),
    is_bestseller: z.boolean(),
    seo_title: optionalText(70),
    seo_description: optionalText(170),
    images: z.array(productImageInput).max(20, "20 images maximum."),
    variants: z.array(productVariantInput).max(20, "20 coloris maximum."),
    collection_ids: z.array(id).max(50),
  })
  .refine((p) => p.discount_price == null || p.discount_price < p.price, {
    message: "Le prix remisé doit être inférieur au prix.",
    path: ["discount_price"],
  });

export type ProductFormInput = z.input<typeof productSchema>;
export type ProductFormValues = z.output<typeof productSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Nom requis.").max(120),
  slug,
  description: optionalText(1000),
  image_url: optionalUrl,
  parent_id: optionalId,
  sort_order: z.coerce.number().int().min(-1000).max(10000),
  is_active: z.boolean(),
  show_in_menu: z.boolean(),
  seo_title: optionalText(70),
  seo_description: optionalText(170),
});
export type CategoryFormInput = z.input<typeof categorySchema>;

export const brandSchema = z.object({
  name: z.string().trim().min(1, "Nom requis.").max(120),
  slug,
  logo_url: optionalUrl,
  cover_url: optionalUrl,
  description: optionalText(2000),
  website_url: optionalUrl,
  is_active: z.boolean(),
  is_featured: z.boolean(),
  sort_order: z.coerce.number().int().min(-1000).max(10000),
});
export type BrandFormInput = z.input<typeof brandSchema>;

export const collectionSchema = z.object({
  name: z.string().trim().min(1, "Nom requis.").max(120),
  slug,
  eyebrow: optionalText(60),
  description: optionalText(2000),
  image_url: optionalUrl,
  is_active: z.boolean(),
  is_featured: z.boolean(),
  sort_order: z.coerce.number().int().min(-1000).max(10000),
  seo_title: optionalText(70),
  seo_description: optionalText(170),
  product_ids: z.array(id).max(500),
});
export type CollectionFormInput = z.input<typeof collectionSchema>;

const hex = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Couleur hexadécimale (#000000).")
  .or(z.literal(""))
  .optional()
  .transform((v) => (v ? v : undefined));

export const settingsSchema = z.object({
  store_name: z.string().trim().min(1, "Nom requis.").max(120),
  tagline: optionalText(200),
  logo_url: optionalUrl,
  address: optionalText(200),
  city: optionalText(100),
  postal_code: optionalText(20),
  country: optionalText(80),
  phone: optionalText(30),
  whatsapp: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v === "" || /^\+?[\d\s.-]{6,}$/.test(v), "Numéro international, ex. +33 6 12 34 56 78.")
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  email: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === "" || z.email().safeParse(v).success, "E-mail invalide.")
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  opening_hours: z.array(z.object({ day: z.string().trim().max(40), hours: z.string().trim().max(80) })).max(14),
  socials: z.object({
    instagram: optionalUrl,
    facebook: optionalUrl,
    tiktok: optionalUrl,
    youtube: optionalUrl,
    pinterest: optionalUrl,
  }),
  google_maps_url: optionalUrl,
  google_maps_embed_url: optionalUrl,
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Code ISO à 3 lettres (EUR, TND, MAD…)."),
  default_locale: z.enum(["fr", "ar"]),
  theme: z.object({ background: hex, surface: hex, text: hex, muted: hex, accent: hex, border: hex }),
  seo_title: optionalText(70),
  seo_description: optionalText(170),
  demo_notice: z.boolean(),
  about_content: z.object({
    title: optionalText(120),
    intro: optionalText(400),
    body: optionalText(5000),
    image_url: optionalUrl,
    values: z.array(z.object({ title: z.string().trim().max(80), body: z.string().trim().max(400) })).max(8),
  }),
});
export type SettingsFormInput = z.input<typeof settingsSchema>;

export const requestStatusSchema = z.enum(["new", "contacted", "completed"]);
