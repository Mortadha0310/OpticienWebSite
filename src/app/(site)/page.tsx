import type { Metadata } from "next";
import { Hero } from "@/features/home/hero";
import { FeaturedCollections } from "@/features/home/featured-collections";
import { Bestsellers, BrandsShowcase, Editorial, PromoBanner, Services, SocialGallery } from "@/features/home/sections";
import { getBrands, getCollections, getHomepageSections, getSiteSettings } from "@/lib/data/site";
import { getProductCounts } from "@/lib/data/products";
import { parseHomepageContent, type HomepageSection } from "@/lib/validation/homepage";
import { pad, getSiteUrl } from "@/lib/utils";
import { JsonLd } from "@/components/site/json-ld";
import { localBusinessJsonLd } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    alternates: { canonical: "/" },
    title: { absolute: settings.seo_title || settings.store_name },
  };
}

export default async function HomePage() {
  const [sections, settings, collections, brands, counts] = await Promise.all([
    getHomepageSections(),
    getSiteSettings(),
    getCollections(),
    getBrands(),
    getProductCounts(),
  ]);

  // The hero is always rendered (with defaults) so the page never starts empty.
  const heroSection = sections.find((s) => s.key === "hero") as HomepageSection<"hero"> | undefined;
  const hero = heroSection?.content ?? parseHomepageContent("hero", {});

  let counter = 0;
  const nextIndex = () => pad(++counter);

  return (
    <>
      <JsonLd data={localBusinessJsonLd(settings, getSiteUrl())} />
      <Hero content={hero} storeName={settings.store_name} />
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
                  index={nextIndex()}
                />
              );
            case "bestsellers":
              return (
                <Bestsellers
                  key={section.id}
                  content={(section as HomepageSection<"bestsellers">).content}
                  settings={settings}
                  index={nextIndex()}
                />
              );
            case "editorial":
              return <Editorial key={section.id} content={(section as HomepageSection<"editorial">).content} index={nextIndex()} />;
            case "brands":
              return (
                <BrandsShowcase
                  key={section.id}
                  content={(section as HomepageSection<"brands">).content}
                  brands={brands}
                  counts={counts.byBrand}
                  index={nextIndex()}
                />
              );
            case "promo":
              return <PromoBanner key={section.id} content={(section as HomepageSection<"promo">).content} />;
            case "services":
              return <Services key={section.id} content={(section as HomepageSection<"services">).content} index={nextIndex()} />;
            case "social":
              return (
                <SocialGallery
                  key={section.id}
                  content={(section as HomepageSection<"social">).content}
                  settings={settings}
                  index={nextIndex()}
                />
              );
            default:
              return null;
          }
        })}
    </>
  );
}
