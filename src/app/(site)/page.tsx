import type { Metadata } from "next";
import { Hero } from "@/features/home/hero";
import { FeaturedCollections } from "@/features/home/featured-collections";
import { Bestsellers, BrandsShowcase, Editorial, PromoBanner, Services, SocialGallery } from "@/features/home/sections";
import { getBrands, getCollections, getHomepageSections, getSiteSettings } from "@/lib/data/site";
import { getProductCounts } from "@/lib/data/products";
import { getTryOnCatalog } from "@/lib/data/tryon";
import type { TryOnFrame } from "@/features/tryon/frame-spec";
import { parseHomepageContent, type HomepageSection } from "@/lib/validation/homepage";
import { getSiteUrl, whatsappHref } from "@/lib/utils";
import { JsonLd } from "@/components/site/json-ld";
import { localBusinessJsonLd } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    alternates: { canonical: "/" },
    title: { absolute: settings.seo_title || settings.store_name },
  };
}

/** Four frames of different shapes for the hero mirror, optical first. */
function heroFrames(catalog: TryOnFrame[]) {
  const picked: TryOnFrame[] = [];
  const shapes = new Set<string>();
  for (const f of [...catalog.filter((f) => !f.spec.sun), ...catalog.filter((f) => f.spec.sun)]) {
    if (picked.length === 4) break;
    if (shapes.has(f.spec.shape)) continue;
    shapes.add(f.spec.shape);
    picked.push(f);
  }
  if (picked.length > 2 && !picked.some((f) => f.spec.sun)) {
    const sun = catalog.find((f) => f.spec.sun);
    if (sun) picked[picked.length - 1] = sun;
  }
  return picked;
}

export default async function HomePage() {
  const [sections, settings, collections, brands, counts, catalog] = await Promise.all([
    getHomepageSections(),
    getSiteSettings(),
    getCollections(),
    getBrands(),
    getProductCounts(),
    getTryOnCatalog(),
  ]);

  // The hero is always rendered (with defaults) so the page never starts empty.
  const heroSection = sections.find((s) => s.key === "hero") as HomepageSection<"hero"> | undefined;
  const hero = heroSection?.content ?? parseHomepageContent("hero", {});
  // Packshots per brand for the brand cards (front views, most viewed first).
  const brandImages: Record<string, string[]> = {};
  for (const f of catalog) {
    if (!f.brand || !f.image) continue;
    const list = (brandImages[f.brand] ??= []);
    if (list.length < 2) list.push(f.image);
  }


  return (
    <>
      <JsonLd data={localBusinessJsonLd(settings, getSiteUrl())} />
      <Hero
        content={hero}
        storeName={settings.store_name}
        frames={heroFrames(catalog)}
        currency={settings.currency}
        whatsappHref={whatsappHref(settings.whatsapp, `Bonjour ${settings.store_name}, `)}
        demo={settings.demo_notice}
      />
      {sections
        .filter((s) => s.key !== "hero")
        .map((section) => {
          switch (section.key) {
            case "featured_collections":
              return (
                <FeaturedCollections
                  key={section.id}
                  content={(section as HomepageSection<"featured_collections">).content}
                  collections={collections}
                  counts={counts.byCollection}
                />
              );
            case "bestsellers":
              return (
                <Bestsellers
                  key={section.id}
                  content={(section as HomepageSection<"bestsellers">).content}
                  settings={settings}
                />
              );
            case "editorial":
              return <Editorial key={section.id} content={(section as HomepageSection<"editorial">).content} />;
            case "brands":
              return (
                <BrandsShowcase
                  key={section.id}
                  content={(section as HomepageSection<"brands">).content}
                  brands={brands}
                  counts={counts.byBrand}
                  images={brandImages}
                />
              );
            case "promo":
              return <PromoBanner key={section.id} content={(section as HomepageSection<"promo">).content} />;
            case "services":
              return <Services key={section.id} content={(section as HomepageSection<"services">).content} />;
            case "social":
              return (
                <SocialGallery
                  key={section.id}
                  content={(section as HomepageSection<"social">).content}
                  settings={settings}
                />
              );
            default:
              return null;
          }
        })}
    </>
  );
}
