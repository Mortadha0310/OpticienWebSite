import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { BenchMat } from "@/components/site/bench-mat";
import { STATION_DRAWINGS } from "./station-drawings";
import { SectionHeading } from "@/components/site/section-heading";
import { ImageReveal, Reveal } from "@/components/site/motion";
import { SmartImage } from "@/components/ui/smart-image";
import { InstagramIcon } from "@/components/icons/social";
import { getHighlightedProducts } from "@/lib/data/products";
import type { Brand, SiteSettings } from "@/types/models";
import type {
  BestsellersContent,
  BrandsSectionContent,
  EditorialContent,
  PromoContent,
  ServicesContent,
  SocialContent,
} from "@/lib/validation/homepage";
import { ProductCarousel } from "./product-carousel";

export async function Bestsellers({ content, settings }: { content: BestsellersContent; settings: SiteSettings }) {
  const products = await getHighlightedProducts(content.mode, content.product_ids, 12);
  if (!products.length) return null;
  const link =
    content.mode === "new" ? "/boutique?nouveautes=1" : content.mode === "bestsellers" ? "/boutique?tri=popular" : "/boutique";
  return (
    <section className="overflow-hidden border-b border-line py-20 md:py-28" aria-label={content.title}>
      <div className="container-x">
        <SectionHeading title={content.title || "Sur l’établi"} link={{ href: link, label: "Toute la boutique" }} />
        <div className="mt-12 md:mt-16">
          <ProductCarousel
            products={products}
            ctx={{ currency: settings.currency, whatsapp: settings.whatsapp }}
            label={content.title || "Montures"}
          />
        </div>
      </div>
    </section>
  );
}

/** The four confirmed services, as the stations of the workshop, on the bench. */
export function Services({ content }: { content: ServicesContent }) {
  const items = content.items.filter((i) => i.title);
  if (!items.length) return null;
  return (
    <section className="bench relative isolate overflow-hidden py-20 md:py-28" aria-label={content.title}>
      <BenchMat id="services-mat" />
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]">
            <SectionHeading title={content.title || "L’atelier"} tone="bench" />
            <Reveal>
              <Link
                href="/contact"
                className="mt-8 inline-flex h-12 items-center gap-2 bg-accent px-6 text-[0.9375rem] font-semibold text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)] transition-colors hover:bg-[#c99a4c]"
              >
                Prendre rendez-vous <ArrowRight className="size-4" strokeWidth={2} />
              </Link>
            </Reveal>
          </div>
        </div>
        <ul className="border-t-2 border-on-bench/70 lg:col-span-8">
          {items.map((item, i) => {
            const Drawing = STATION_DRAWINGS[i % STATION_DRAWINGS.length]!;
            return (
              <Reveal
                as="li"
                key={item.title}
                delay={i * 0.04}
                className="grid grid-cols-[3.5rem_1fr] gap-x-5 gap-y-2 border-b border-[var(--bench-line-strong)] py-7 md:grid-cols-[4.5rem_minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-x-8 md:py-9"
              >
                <Drawing className="size-14 text-accent md:size-[4.5rem]" />
                <h3 className="display-sm self-center">{item.title}</h3>
                <p className="col-start-2 leading-relaxed text-on-bench-muted md:col-start-3 md:self-center">{item.body}</p>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function Editorial({ content }: { content: EditorialContent }) {
  if (!content.title && !content.body) return null;
  return (
    <section className="py-20 md:py-28" aria-label={content.title.replace(/\n/g, " ")}>
      <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6 lg:col-start-1">
          <div className="bg-white p-2.5 shadow-[0_22px_34px_-24px_rgb(0_0_0/0.45)]">
            <ImageReveal className="aspect-[5/4] bg-sand">
              <SmartImage src={content.image_url} alt="" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
            </ImageReveal>
          </div>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <Reveal>
            <h2 className="display-lg">{content.title.replace(/\n/g, " ")}</h2>
            <div className="mt-7 max-w-[56ch] whitespace-pre-line text-[1.0625rem] leading-relaxed text-stone">{content.body}</div>
            <Link
              href={content.cta_label && content.cta_href ? content.cta_href : "/a-propos"}
              className="mt-9 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold underline decoration-accent decoration-2 underline-offset-[0.35em] hover:decoration-ink"
            >
              {content.cta_label || "Découvrir la boutique"} <ArrowRight className="size-4" strokeWidth={2} />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function BrandsShowcase({
  content,
  brands,
  counts,
}: {
  content: BrandsSectionContent;
  brands: Brand[];
  counts: Record<string, number>;
}) {
  const featured = brands.filter((b) => b.is_featured);
  const list = (featured.length ? featured : brands).slice(0, 10);
  if (!list.length) return null;
  return (
    <section className="py-20 md:py-28" aria-label={content.title}>
      <div className="container-x">
        <SectionHeading title={content.title || "Les marques"} link={{ href: "/marques", label: "Toutes les marques" }} />
        <ul className="mt-12 grid border-s border-t border-line sm:grid-cols-2 lg:grid-cols-4 md:mt-16">
          {list.map((brand, i) => (
            <Reveal as="li" key={brand.id} delay={(i % 4) * 0.04} y={10} className="border-b border-e border-line">
              <Link href={`/marques/${brand.slug}`} className="group flex h-full min-h-48 flex-col justify-between bg-paper p-6 transition-colors duration-300 hover:bg-white">
                <span className="flex items-start justify-between gap-3">
                  {brand.logo_url ? (
                    <span className="relative block h-10 w-28">
                      <SmartImage src={brand.logo_url} alt={brand.name} fill sizes="112px" className="object-contain object-left" />
                    </span>
                  ) : (
                    <span className="display-md">{brand.name}</span>
                  )}
                  <ArrowUpRight className="size-5 shrink-0 text-stone transition-colors group-hover:text-ink" strokeWidth={1.75} />
                </span>
                <span className="mt-8 flex items-end justify-between gap-3">
                  <span className="line-clamp-2 max-w-[28ch] text-sm leading-snug text-stone">{brand.description?.split(".")[0]}</span>
                  <span className="shrink-0 text-sm text-stone"><span className="figure text-ink">{counts[brand.id] ?? 0}</span> modèles</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function PromoBanner({ content }: { content: PromoContent }) {
  if (!content.title) return null;
  return (
    <section className="bench relative isolate overflow-hidden py-20 md:py-28" aria-label={content.title.replace(/\n/g, " ")}>
      <BenchMat id="promo-mat" />
      <div className="container-x grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        <Reveal className="lg:col-span-5">
          <h2 className="display-lg max-w-[14ch]">{content.title.replace(/\n/g, " ")}</h2>
          {content.body ? <p className="mt-6 max-w-[42ch] text-[1.0625rem] leading-relaxed text-on-bench-muted">{content.body}</p> : null}
          {content.cta_label && content.cta_href ? (
            <Link
              href={content.cta_href}
              className="mt-9 inline-flex h-12 items-center gap-2 bg-accent px-6 text-[0.9375rem] font-semibold text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)] transition-colors hover:bg-[#c99a4c]"
            >
              {content.cta_label} <ArrowRight className="size-4" strokeWidth={2} />
            </Link>
          ) : null}
        </Reveal>
        <div className="lg:col-span-6 lg:col-start-7">
          <div className="relative rotate-1 bg-white p-2.5 shadow-[0_28px_40px_-24px_rgb(0_0_0/0.6),0_2px_6px_rgb(0_0_0/0.25)]">
            <div className="relative aspect-[3/2] overflow-hidden bg-sand">
              <SmartImage src={content.image_url} alt="" fill sizes="(min-width:1024px) 46vw, 100vw" className="object-cover" />
            </div>
            <span aria-hidden className="absolute start-1/2 top-0 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent-ink bg-accent" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function SocialGallery({ content, settings }: { content: SocialContent; settings: SiteSettings }) {
  const images = content.images.filter((i) => i.url);
  if (!images.length) return null;
  const instagram = settings.socials.instagram;
  return (
    <section className="py-20 md:py-28" aria-label={content.title}>
      <div className="container-x">
        <SectionHeading
          title={content.title || "Suivez l’atelier"}
          link={instagram ? { href: instagram, label: content.handle || "Instagram" } : undefined}
        />
        <ul className="mt-12 grid grid-cols-2 gap-2 md:mt-16 md:grid-cols-3 lg:grid-cols-6">
          {images.slice(0, 6).map((img, i) => {
            const href = img.href || instagram;
            const inner = (
              <span className="relative block aspect-square overflow-hidden bg-sand">
                <SmartImage
                  src={img.url}
                  alt={img.alt || ""}
                  fill
                  sizes="(min-width:1024px) 16vw, (min-width:768px) 33vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                />
                {href ? (
                  <span className="absolute end-2 top-2 grid size-8 place-items-center bg-paper/90 text-ink opacity-0 transition-opacity group-hover:opacity-100">
                    <InstagramIcon className="size-4" />
                  </span>
                ) : null}
              </span>
            );
            return (
              <li key={img.url + i} className="group">
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={img.alt || "Voir la publication"}>
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
