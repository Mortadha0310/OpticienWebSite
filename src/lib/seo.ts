import type { ProductDetail, SiteSettings } from "@/types/models";

const AVAILABILITY: Record<ProductDetail["stock_status"], string> = {
  in_stock: "https://schema.org/InStock",
  low_stock: "https://schema.org/LimitedAvailability",
  out_of_stock: "https://schema.org/OutOfStock",
  on_order: "https://schema.org/PreOrder",
};

export function localBusinessJsonLd(settings: SiteSettings, siteUrl: string) {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Optician",
    name: settings.store_name,
    url: siteUrl,
  };
  if (settings.tagline) data.description = settings.tagline;
  if (settings.logo_url) data.logo = settings.logo_url;
  if (settings.phone) data.telephone = settings.phone;
  if (settings.email) data.email = settings.email;
  if (settings.address || settings.city) {
    data.address = {
      "@type": "PostalAddress",
      streetAddress: settings.address ?? undefined,
      addressLocality: settings.city ?? undefined,
      postalCode: settings.postal_code ?? undefined,
      addressCountry: settings.country ?? undefined,
    };
  }
  if (settings.google_maps_url) data.hasMap = settings.google_maps_url;
  const sameAs = Object.values(settings.socials).filter(Boolean);
  if (sameAs.length) data.sameAs = sameAs;
  const hours = settings.opening_hours.filter((h) => h.day && h.hours && !/ferm/i.test(h.hours));
  if (hours.length) data.openingHours = hours.map((h) => `${h.day} ${h.hours}`);
  return data;
}

export function productJsonLd(product: ProductDetail, settings: SiteSettings, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.reference,
    mpn: product.reference,
    description: product.description ?? undefined,
    image: product.images.map((i) => i.url),
    url,
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    category: product.category?.name,
    color: product.frame_color ?? undefined,
    material: product.frame_material ?? undefined,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: settings.currency,
      price: product.effective_price.toFixed(2),
      availability: AVAILABILITY[product.stock_status],
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: settings.store_name },
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: item.url })),
  };
}
