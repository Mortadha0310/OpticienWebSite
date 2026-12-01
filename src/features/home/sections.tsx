import Link from "next/link";
import { ArrowRight, ArrowUpRight, Eye, Gem, ScanFace, Wrench } from "lucide-react";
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

/** The four confirmed services, as the workshop's stations. */
const STATION_ICONS = [Eye, Wrench, Gem, ScanFace];

export function Services({ content }: { content: ServicesContent }) {
  const items = content.items.filter((i) => i.title);
  if (!items.length) return null;
  return (
    <section className="py-20 md:py-28" aria-label={content.title}>
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]">
            <SectionHeading title={content.title || "L’atelier"} />
            <Reveal delay={0.1}>
              <Link
                href="/contact"
                className="mt-8 inline-flex h-11 items-center gap-2 bg-ink px-5 text-[0.9375rem] font-semibold text-paper transition-colors hover:bg-bench"
              >
                Prendre rendez-vous <ArrowRight className="size-4" strokeWidth={2} />
              </Link>
            </Reveal>
          </div>
        </div>
        <ul className="border-t-2 border-ink lg:col-span-8">
          {items.map((item, i) => {
            const Icon = STATION_ICONS[i % STATION_ICONS.length]!;
            return (
              <Reveal
                as="li"
                key={item.title}
                delay={i * 0.04}
                y={12}
                className="grid grid-cols-[2.75rem_1fr] gap-x-5 gap-y-2 border-b border-line py-7 md:grid-cols-[3rem_minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-x-8 md:py-9"
              >
                <span className="grid size-11 place-items-center bg-bench text-on-bench md:size-12">
                  <Icon className="size-5" strokeWidth={1.75} />
                </span>
                <h3 className="display-sm self-center">{item.title}</h3>
                <p className="col-start-2 leading-relaxed text-stone md:col-start-3 md:self-center">{item.body}</p>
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
    <section className="bench py-20 md:py-28" aria-label={content.title.replace(/\n/g, " ")}>
      <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6 lg:col-start-1">
          <div className="bg-white p-2.5 shadow-[0_28px_40px_-24px_rgb(0_0_0/0.6)]">
            <ImageReveal className="aspect-[5/4] bg-sand">
              <SmartImage src={content.image_url} alt="" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
            </ImageReveal>
          </div>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <Reveal>
            <h2 className="display-lg">{content.title.replace(/\n/g, " ")}</h2>
            <div className="mt-7 max-w-[56ch] whitespace-pre-line text-[1.0625rem] leading-relaxed text-on-bench-muted">{content.body}</div>
            <Link
              href={content.cta_label && content.cta_href ? content.cta_href : "/a-propos"}
              className="mt-9 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold underline decoration-accent decoration-2 underline-offset-[0.35em] hover:decoration-on-bench"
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
                  <span className="figure shrink-0 text-stone">{counts[brand.id] ?? 0} mod.</span>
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
    <section className="border-y border-line bg-sand" aria-label={content.title.replace(/\n/g, " ")}>
      <div className="grid lg:grid-cols-12">
        <div className="relative min-h-[22rem] lg:col-span-7 lg:min-h-[34rem]">
          <SmartImage src={content.image_url} alt="" fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" />
        </div>
        <div className="bench flex flex-col justify-center px-[var(--gutter)] py-14 lg:col-span-5 lg:px-14">
          <Reveal>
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
