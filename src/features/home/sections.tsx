import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/site/section-heading";
import { ImageReveal, LineReveal, Reveal } from "@/components/site/motion";
import { SmartImage } from "@/components/ui/smart-image";
import { Button } from "@/components/ui/button";
import { InstagramIcon } from "@/components/icons/social";
import { getHighlightedProducts } from "@/lib/data/products";
import { pad } from "@/lib/utils";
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
import { ParallaxImage } from "./parallax-image";

export async function Bestsellers({
  content,
  settings,
  index,
}: {
  content: BestsellersContent;
  settings: SiteSettings;
  index: string;
}) {
  const products = await getHighlightedProducts(content.mode, content.product_ids, 12);
  if (!products.length) return null;
  const link =
    content.mode === "new"
      ? "/boutique?nouveautes=1"
      : content.mode === "bestsellers"
        ? "/boutique?tri=popular"
        : "/boutique";
  return (
    <section className="overflow-hidden border-t border-line bg-paper py-24 md:py-36" aria-label={content.title}>
      <div className="container-x">
        <SectionHeading
          index={index}
          eyebrow={content.eyebrow}
          title={content.title || "Meilleures ventes"}
          link={{ href: link, label: "Voir la boutique" }}
        />
        <div className="mt-14 md:mt-20">
          <ProductCarousel
            products={products}
            ctx={{ currency: settings.currency, whatsapp: settings.whatsapp }}
            label={content.title || "Produits"}
          />
        </div>
      </div>
    </section>
  );
}

export function Editorial({ content, index }: { content: EditorialContent; index: string }) {
  if (!content.title && !content.body) return null;
  return (
    <section className="bg-sand py-24 md:py-36" aria-label={content.eyebrow || "Notre maison"}>
      <div className="container-x grid gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-6 lg:col-span-5">
          <ImageReveal className="aspect-[4/5] bg-line">
            <SmartImage src={content.image_url} alt={content.eyebrow || "Notre boutique"} fill sizes="(min-width:768px) 45vw, 100vw" className="object-cover" />
          </ImageReveal>
        </div>
        <div className="flex flex-col justify-center md:col-span-6 md:col-start-7 lg:col-span-6 lg:col-start-7">
          <Reveal y={10}>
            <p className="eyebrow flex items-center gap-3 text-stone">
              <span className="text-ink">{index}</span>
              <span className="h-px w-8 bg-stone/50" aria-hidden />
              {content.eyebrow}
            </p>
          </Reveal>
          <LineReveal text={content.title} className="display-lg mt-6 text-balance" italicLines={[1]} />
          <Reveal delay={0.2}>
            <div className="prose-editorial mt-10 max-w-xl whitespace-pre-line">{content.body}</div>
            {content.cta_label && content.cta_href ? (
              <Button asChild variant="outline" className="mt-10">
                <Link href={content.cta_href}>{content.cta_label}</Link>
              </Button>
            ) : (
              <Button asChild variant="link" className="mt-10">
                <Link href="/a-propos">
                  En savoir plus <ArrowUpRight />
                </Link>
              </Button>
            )}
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
  index,
}: {
  content: BrandsSectionContent;
  brands: Brand[];
  counts: Record<string, number>;
  index: string;
}) {
  const featured = brands.filter((b) => b.is_featured);
  const list = (featured.length ? featured : brands).slice(0, 10);
  if (!list.length) return null;
  return (
    <section className="container-x py-24 md:py-36" aria-label={content.title}>
      <SectionHeading index={index} eyebrow={content.eyebrow} title={content.title || "Nos marques"} link={{ href: "/marques", label: "Toutes les marques" }} />
      <ul className="mt-14 border-t border-line md:mt-20">
        {list.map((brand, i) => (
          <Reveal as="li" key={brand.id} delay={i * 0.04} y={16} className="border-b border-line">
              <Link
                href={`/marques/${brand.slug}`}
                className="group grid grid-cols-12 items-center gap-4 py-6 transition-[padding] duration-700 ease-[var(--ease-out-expo)] md:py-8 md:hover:ps-6"
              >
                <span className="label-xs col-span-2 text-stone md:col-span-1">{pad(i + 1)}</span>
                <span className="col-span-8 flex items-center gap-5 md:col-span-7">
                  {brand.logo_url ? (
                    <span className="relative hidden h-10 w-24 shrink-0 md:block">
                      <SmartImage src={brand.logo_url} alt="" fill sizes="96px" className="object-contain object-left grayscale transition duration-500 group-hover:grayscale-0" />
                    </span>
                  ) : null}
                  <span className="font-display text-[2rem] leading-none md:text-[3.25rem] md:group-hover:italic">{brand.name}</span>
                </span>
                <span className="col-span-3 hidden text-sm text-stone md:block">{brand.description?.split(".")[0]}</span>
                <span className="col-span-2 flex items-center justify-end gap-3 md:col-span-1">
                  <span className="label-xs hidden text-stone sm:inline">{counts[brand.id] ?? 0}</span>
                  <ArrowUpRight className="size-5 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" strokeWidth={1.2} />
                </span>
              </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

export function PromoBanner({ content }: { content: PromoContent }) {
  if (!content.title) return null;
  return (
    <section className="relative isolate overflow-hidden bg-ink text-white" aria-label={content.title}>
      <ParallaxImage src={content.image_url} alt="" />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,0.6)_0%,rgba(0,0,0,0.2)_60%,rgba(0,0,0,0.05)_100%)]" />
      <div className="container-x flex min-h-[80svh] flex-col justify-end py-20 md:min-h-[88svh] md:py-28">
        <Reveal y={10}>
          <p className="eyebrow text-white/75">{content.eyebrow}</p>
        </Reveal>
        <LineReveal text={content.title} className="display-xl mt-6 max-w-[14ch] text-balance" />
        <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <Reveal delay={0.15}>
            <p className="max-w-md text-[1.0625rem] leading-relaxed text-white/85">{content.body}</p>
          </Reveal>
          {content.cta_label && content.cta_href ? (
            <Reveal delay={0.25}>
              <Button asChild variant="light" size="lg">
                <Link href={content.cta_href}>
                  {content.cta_label} <ArrowUpRight />
                </Link>
              </Button>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function Services({ content, index }: { content: ServicesContent; index: string }) {
  const items = content.items.filter((i) => i.title);
  if (!items.length) return null;
  return (
    <section className="container-x py-24 md:py-36" aria-label={content.title}>
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-[calc(var(--header-h)+3rem)]">
            <SectionHeading index={index} eyebrow={content.eyebrow} title={content.title || "Nos services"} />
            <Reveal delay={0.2}>
              <Button asChild variant="outline" className="mt-10">
                <Link href="/contact">Prendre contact</Link>
              </Button>
            </Reveal>
          </div>
        </div>
        <ol className="border-t border-line md:col-span-6 md:col-start-7">
          {items.map((item, i) => (
            <Reveal
              as="li"
              key={item.title}
              delay={i * 0.05}
              y={18}
              className="group grid grid-cols-[3.5rem_1fr] gap-4 border-b border-line py-8 md:grid-cols-[5rem_1fr] md:py-10"
            >
                <span className="font-display text-2xl italic text-accent">{pad(i + 1)}</span>
                <div>
                  <h3 className="font-display text-[1.75rem] leading-tight md:text-[2.1rem]">{item.title}</h3>
                  <p className="mt-3 max-w-md leading-relaxed text-stone">{item.body}</p>
                </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function SocialGallery({ content, settings, index }: { content: SocialContent; settings: SiteSettings; index: string }) {
  const images = content.images.filter((i) => i.url);
  if (!images.length) return null;
  const instagram = settings.socials.instagram;
  const layout = [
    "col-span-2 row-span-2 md:col-span-2 md:row-span-2",
    "col-span-1",
    "col-span-1 md:mt-12",
    "col-span-1",
    "col-span-1 md:-mt-12",
    "col-span-2 md:col-span-2",
  ];
  return (
    <section className="border-t border-line py-24 md:py-36" aria-label={content.title}>
      <div className="container-x">
        <SectionHeading
          index={index}
          eyebrow={content.eyebrow}
          title={content.title || "Suivez-nous"}
          link={instagram ? { href: instagram, label: content.handle || "Instagram" } : undefined}
        />
        <div className="mt-14 grid auto-rows-[38vw] grid-cols-2 gap-3 md:mt-20 md:auto-rows-[17vw] md:grid-cols-6 md:gap-5 2xl:auto-rows-[270px]">
          {images.slice(0, 6).map((img, i) => {
            const inner = (
              <ImageReveal className="h-full w-full bg-sand" delay={(i % 3) * 0.08}>
                <SmartImage src={img.url} alt={img.alt || ""} fill sizes="(min-width:768px) 33vw, 50vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-105" />
                <span className="absolute inset-0 grid place-items-center bg-ink/0 text-white opacity-0 transition duration-500 group-hover:bg-ink/25 group-hover:opacity-100">
                  <InstagramIcon className="size-7" />
                </span>
              </ImageReveal>
            );
            const href = img.href || instagram;
            return (
              <div key={img.url + i} className={`group relative ${layout[i] ?? "col-span-1"}`}>
                {href ? (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="block h-full" aria-label={img.alt || "Voir sur les réseaux sociaux"}>
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
