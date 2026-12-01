import { z } from "zod";

const text = (max = 400) => z.string().trim().max(max).default("");
const href = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || v.startsWith("/") || /^https?:\/\//i.test(v), "Lien invalide (commencez par / ou https://)")
  .default("");
const imageUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === "" || /^https?:\/\//i.test(v) || v.startsWith("/"), "URL d’image invalide")
  .default("");

export const heroSchema = z.object({
  eyebrow: text(80),
  title: text(160),
  subtitle: text(400),
  primary_cta_label: text(60),
  primary_cta_href: href,
  secondary_cta_label: text(60),
  secondary_cta_href: href,
  image_url: imageUrl,
  secondary_image_url: imageUrl,
});

export const featuredCollectionsSchema = z.object({
  eyebrow: text(80),
  title: text(160),
  items: z.array(z.object({ collection_id: z.guid() })).max(8).default([]),
});

export const bestsellersSchema = z.object({
  eyebrow: text(80),
  title: text(160),
  mode: z.enum(["bestsellers", "featured", "new", "manual"]).default("bestsellers"),
  product_ids: z.array(z.guid()).max(24).default([]),
});

export const editorialSchema = z.object({
  eyebrow: text(80),
  title: text(200),
  body: text(2000),
  image_url: imageUrl,
  cta_label: text(60),
  cta_href: href,
});

export const brandsSectionSchema = z.object({
  eyebrow: text(80),
  title: text(160),
});

export const promoSchema = z.object({
  eyebrow: text(80),
  title: text(200),
  body: text(600),
  cta_label: text(60),
  cta_href: href,
  image_url: imageUrl,
});

export const servicesSchema = z.object({
  eyebrow: text(80),
  title: text(200),
  items: z.array(z.object({ title: text(80), body: text(400) })).max(8).default([]),
});

export const socialSchema = z.object({
  eyebrow: text(80),
  title: text(160),
  handle: text(80),
  images: z.array(z.object({ url: imageUrl, alt: text(160), href })).max(12).default([]),
});

export const homepageSchemas = {
  hero: heroSchema,
  featured_collections: featuredCollectionsSchema,
  bestsellers: bestsellersSchema,
  editorial: editorialSchema,
  brands: brandsSectionSchema,
  promo: promoSchema,
  services: servicesSchema,
  social: socialSchema,
} as const;

export type HomepageKey = keyof typeof homepageSchemas;
export type HeroContent = z.infer<typeof heroSchema>;
export type FeaturedCollectionsContent = z.infer<typeof featuredCollectionsSchema>;
export type BestsellersContent = z.infer<typeof bestsellersSchema>;
export type EditorialContent = z.infer<typeof editorialSchema>;
export type BrandsSectionContent = z.infer<typeof brandsSectionSchema>;
export type PromoContent = z.infer<typeof promoSchema>;
export type ServicesContent = z.infer<typeof servicesSchema>;
export type SocialContent = z.infer<typeof socialSchema>;

export interface HomepageContentMap {
  hero: HeroContent;
  featured_collections: FeaturedCollectionsContent;
  bestsellers: BestsellersContent;
  editorial: EditorialContent;
  brands: BrandsSectionContent;
  promo: PromoContent;
  services: ServicesContent;
  social: SocialContent;
}

export interface HomepageSection<K extends HomepageKey = HomepageKey> {
  id: string;
  key: K;
  label: string;
  content: HomepageContentMap[K];
  is_active: boolean;
  sort_order: number;
}

export function parseHomepageContent<K extends HomepageKey>(key: K, raw: unknown): HomepageContentMap[K] {
  const schema = homepageSchemas[key];
  const result = schema.safeParse(raw ?? {});
  if (result.success) return result.data as HomepageContentMap[K];
  return schema.parse({}) as HomepageContentMap[K];
}

export function isHomepageKey(key: string): key is HomepageKey {
  return key in homepageSchemas;
}
