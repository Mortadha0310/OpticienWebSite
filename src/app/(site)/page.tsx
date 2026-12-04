import type { Metadata } from "next";
import { Fragment } from "react";
import { Hero } from "@/features/home/hero";
import { FeaturedCollections } from "@/features/home/featured-collections";
import {
  Bestsellers,
  BrandsShowcase,
  Editorial,
  PromoBanner,
  Services,
  SocialGallery,
} from "@/features/home/sections";
import {
  getBrands,
  getCollections,
  getHomepageSections,
  getSiteSettings,
} from "@/lib/data/site";
import { getHighlightedProducts, getProductCounts } from "@/lib/data/products";
import {
  parseHomepageContent,
  type HomepageSection,
} from "@/lib/validation/homepage";
import { getSiteUrl, whatsappHref } from "@/lib/utils";
import { JsonLd } from "@/components/site/json-ld";
import { TryOnShowcase } from "@/features/home/tryon-showcase";
import { brandPackshots } from "@/features/brands/brand-card";
import { getTryOnCatalog } from "@/lib/data/tryon";
import type { TryOnFrame } from "@/features/tryon/frame-spec";
import { localBusinessJsonLd } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    alternates: { canonical: "/" },
    title: { absolute: settings.seo_title || settings.store_name },
  };
}

/**
 * Four frames for the try-on showcase: a man's frame first (the hero already
 * shows the featured frame on the woman), then alternate, with one sun frame.
 */
function showcaseFrames(catalog: TryOnFrame[], skip: string | undefined) {
  const pool = catalog.filter((f) => f.tryonImage && f.slug !== skip);
  const men = pool.filter((f) => f.gender === "homme");
  const rest = pool.filter((f) => f.gender !== "homme");
  const picks: TryOnFrame[] = [];
  const optical = (l: TryOnFrame[]) => l.filter((f) => !f.spec.sun);
  for (const f of [
    optical(men)[0],
    optical(rest)[0],
    optical(men)[1],
    rest.find((f) => f.spec.sun),
  ])
    if (f && !picks.includes(f)) picks.push(f);
  for (const f of pool)
    if (picks.length < 4 && !picks.includes(f)) picks.push(f);
  return picks.slice(0, 4);
}

/** The hero rail: every frame with a try-on cut-out, the featured one first. */
function heroFrames(catalog: TryOnFrame[], first: string | undefined) {
  const pool = catalog.filter((f) => f.tryonImage);
  const lead = pool.find((f) => f.slug === first);
  return (lead ? [lead, ...pool.filter((f) => f !== lead)] : pool).slice(0, 14);
}

export default async function HomePage() {
  const [sections, settings, collections, brands, counts, featured, catalog] =
    await Promise.all([
      getHomepageSections(),
      getSiteSettings(),
      getCollections(),
      getBrands(),
      getProductCounts(),
      getHighlightedProducts("featured", [], 1),
      getTryOnCatalog(),
    ]);
  const brandImages = brandPackshots(catalog);
  const showcase = showcaseFrames(catalog, featured[0]?.slug);

  // The hero is always rendered (with defaults) so the page never starts empty.
  const heroSection = sections.find((s) => s.key === "hero") as
    | HomepageSection<"hero">
    | undefined;
  const hero = heroSection?.content ?? parseHomepageContent("hero", {});

  return (
    <>
      <JsonLd data={localBusinessJsonLd(settings, getSiteUrl())} />
      <Hero
        content={hero}
        storeName={settings.store_name}
        frame={featured[0] ?? null}
        frames={heroFrames(catalog, featured[0]?.slug)}
        currency={settings.currency}
        whatsappHref={whatsappHref(
          settings.whatsapp,
          `Bonjour ${settings.store_name}, `,
        )}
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
                  content={
                    (section as HomepageSection<"featured_collections">).content
                  }
                  collections={collections}
                  counts={counts.byCollection}
                />
              );
            case "bestsellers":
              return (
                <Fragment key={section.id}>
                  <Bestsellers
                    content={
                      (section as HomepageSection<"bestsellers">).content
                    }
                    settings={settings}
                  />
                  {showcase.length ? (
                    <TryOnShowcase
                      frames={showcase}
                      currency={settings.currency}
                    />
                  ) : null}
                </Fragment>
              );
            case "editorial":
              return (
                <Editorial
                  key={section.id}
                  content={(section as HomepageSection<"editorial">).content}
                />
              );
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
              return (
                <PromoBanner
                  key={section.id}
                  content={(section as HomepageSection<"promo">).content}
                />
              );
            case "services":
              return (
                <Services
                  key={section.id}
                  content={(section as HomepageSection<"services">).content}
                />
              );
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
