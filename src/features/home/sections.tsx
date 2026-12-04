import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { STATION_DRAWINGS } from "./station-drawings";
import { SectionHeading } from "@/components/site/section-heading";
import { ImageReveal, Reveal } from "@/components/site/motion";
import { SmartImage } from "@/components/ui/smart-image";
import { BrandCard } from "@/features/brands/brand-card";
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
import { BookingTicket } from "./booking-ticket";

/** Titles written for the previous design, shown with this one's wording. */
const LEGACY_TITLES: Record<string, string> = { "Sur l’établi": "Sélection de la boutique" };
const title = (value: string | undefined, fallback: string) => (value ? (LEGACY_TITLES[value] ?? value) : fallback);

export async function Bestsellers({ content, settings }: { content: BestsellersContent; settings: SiteSettings }) {
  const products = await getHighlightedProducts(content.mode, content.product_ids, 12);
  if (!products.length) return null;
  const link =
    content.mode === "new" ? "/boutique?nouveautes=1" : content.mode === "bestsellers" ? "/boutique?tri=popular" : "/boutique";
  return (
    <section className="overflow-hidden py-20 md:py-28" aria-label={title(content.title, "Sélection de la boutique")}>
      <div className="container-x">
        <SectionHeading title={title(content.title, "Sélection de la boutique")} link={{ href: link, label: "Toute la boutique" }} />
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

/** The four confirmed services on the dark band, with the booking ticket. */
export function Services({ content }: { content: ServicesContent }) {
  const items = content.items.filter((i) => i.title);
  if (!items.length) return null;
  return (
    <section className="tain py-20 md:py-28" aria-label={content.title}>
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]">
            <SectionHeading title={content.title || "En boutique"} intro="Après l’essai en ligne, l’opticien vérifie les mesures et ajuste la monture à votre visage." tone="tain" />
            <Reveal>
              <BookingTicket className="mt-9" />
            </Reveal>
          </div>
        </div>
        <ul className="border-t border-on-tain/40 lg:col-span-7">
          {items.map((item, i) => {
            const Drawing = STATION_DRAWINGS[i % STATION_DRAWINGS.length]!;
            return (
              <Reveal
                as="li"
                key={item.title}
                delay={i * 0.04}
                className="grid grid-cols-[3rem_1fr] gap-x-5 gap-y-2 border-b border-[var(--tain-line)] py-7 md:grid-cols-[3.5rem_minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-x-8 md:py-8"
              >
                <Drawing className="size-12 text-[#8fa0ff] md:size-14" />
                <h3 className="display-sm self-center">{item.title}</h3>
                <p className="col-start-2 leading-relaxed text-on-tain-muted md:col-start-3 md:self-center">{item.body}</p>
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
          <div className="rounded-[28px] bg-white p-2.5">
            <ImageReveal className="aspect-[5/4] overflow-hidden rounded-[20px] bg-sand">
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
              className="mt-9 inline-flex h-12 items-center gap-2 rounded-full border border-line bg-white px-6 text-[0.9375rem] font-semibold transition-colors hover:border-ink/40"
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
  images = {},
}: {
  content: BrandsSectionContent;
  brands: Brand[];
  counts: Record<string, number>;
  /** Packshots of each brand's frames, keyed by brand name. */
  images?: Record<string, string[]>;
}) {
  const featured = brands.filter((b) => b.is_featured);
  const list = (featured.length ? featured : brands).slice(0, 10);
  if (!list.length) return null;
  return (
    <section className="py-20 md:py-28" aria-label={content.title}>
      <div className="container-x">
        <SectionHeading title={content.title || "Les marques"} link={{ href: "/marques", label: "Toutes les marques" }} />
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 md:mt-16">
          {list.map((brand, i) => (
            <Reveal as="li" key={brand.id} delay={(i % 4) * 0.04} y={10}>
              <BrandCard brand={brand} count={counts[brand.id] ?? 0} images={images[brand.name] ?? []} />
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
    <section className="py-20 md:py-28" aria-label={content.title.replace(/\n/g, " ")}>
      <div className="container-x">
        <div className="grid items-center gap-10 overflow-hidden rounded-[32px] bg-white p-3 lg:grid-cols-12 lg:gap-10">
          <div className="relative aspect-[3/2] overflow-hidden rounded-[24px] bg-sand lg:order-2 lg:col-span-7">
            <SmartImage src={content.image_url} alt="" fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
          </div>
          <Reveal className="px-4 pb-6 lg:col-span-5 lg:px-8 lg:pb-0">
            <h2 className="display-lg max-w-[14ch]">{content.title.replace(/\n/g, " ")}</h2>
            {content.body ? <p className="mt-6 max-w-[42ch] text-[1.0625rem] leading-relaxed text-stone">{content.body}</p> : null}
            <div className="mt-9 flex flex-wrap gap-3">
              {content.cta_label && content.cta_href ? (
                <Link
                  href={content.cta_href}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-[#262c34]"
                >
                  {content.cta_label} <ArrowRight className="size-4" strokeWidth={2} />
                </Link>
              ) : null}
              <Link
                href="/essayage"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-6 text-[0.9375rem] font-semibold transition-colors hover:border-ink/40"
              >
                Les essayer en ligne
              </Link>
            </div>
          </Reveal>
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
              <span className="relative block aspect-square overflow-hidden rounded-2xl bg-sand">
                <SmartImage
                  src={img.url}
                  alt={img.alt || ""}
                  fill
                  sizes="(min-width:1024px) 16vw, (min-width:768px) 33vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                />
                {href ? (
                  <span className="absolute end-2 top-2 grid size-8 place-items-center rounded-full bg-white/90 text-ink opacity-0 transition-opacity group-hover:opacity-100">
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
