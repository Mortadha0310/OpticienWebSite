"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import { WhatsAppIcon } from "@/components/icons/social";
import { EASE } from "@/components/site/motion";
import { frameCode, formatPrice } from "@/lib/utils";
import type { HeroContent } from "@/lib/validation/homepage";
import type { ProductCard } from "@/types/models";
import { BookingTicket } from "./booking-ticket";

/**
 * The bench: headline, a working booking ticket, and one real frame laid on
 * the mat with its measuring tag.
 */
export function Hero({
  content,
  storeName,
  frame,
  currency,
  whatsappHref,
}: {
  content: HeroContent;
  storeName: string;
  frame: ProductCard | null;
  currency: string;
  whatsappHref: string | null;
}) {
  const reduce = useReducedMotion();
  const title = content.title || storeName;
  const lines = title.split("\n").filter(Boolean);
  const photo = frame?.images[0]?.url || content.image_url || null;
  const code = frame ? frameCode(frame) : null;

  // "Set down on the bench": a short drop and a settling shadow, once.
  const setDown = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { y: -18 },
          animate: { y: 0 },
          transition: { duration: 0.9, ease: EASE, delay },
        };

  return (
    <section data-hero aria-label={storeName} className="bench relative isolate overflow-hidden">
      <div className="container-x grid gap-12 pb-16 pt-[calc(var(--header-h)+3rem)] md:pb-24 lg:min-h-[min(92svh,860px)] lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-[calc(var(--header-h)+2rem)]">
        <div className="lg:col-span-7">
          <h1 className="display-xl max-w-[13ch] text-on-bench">
            {lines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h1>
          {content.subtitle ? (
            <p className="mt-7 max-w-[46ch] text-[1.0625rem] leading-relaxed text-on-bench-muted md:text-lg">{content.subtitle}</p>
          ) : null}

          <BookingTicket className="mt-10 max-w-2xl" />

          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3 text-[0.9375rem] font-semibold">
            {content.secondary_cta_label && content.secondary_cta_href ? (
              <Link
                href={content.secondary_cta_href}
                className="inline-flex items-center gap-1.5 underline decoration-accent decoration-2 underline-offset-[0.35em] transition-colors hover:decoration-on-bench"
              >
                {content.secondary_cta_label}
                <ArrowRight className="size-4" strokeWidth={2} />
              </Link>
            ) : null}
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-on-bench-muted transition-colors hover:text-on-bench"
              >
                <WhatsAppIcon className="size-[18px]" /> Écrire sur WhatsApp
              </a>
            ) : null}
          </div>
        </div>

        <div className="relative lg:col-span-5">
          <motion.figure {...setDown(0.15)} className="relative mx-auto max-w-md lg:max-w-none">
            {/* The print laid on the mat */}
            <div className="relative bg-white p-2.5 shadow-[0_28px_40px_-24px_rgb(0_0_0/0.6),0_2px_6px_rgb(0_0_0/0.25)]">
              <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                <SmartImage
                  src={photo}
                  alt={frame ? `${frame.name}${frame.brand ? ` — ${frame.brand.name}` : ""}` : storeName}
                  fill
                  priority
                  sizes="(min-width:1024px) 38vw, 90vw"
                  quality={85}
                  className="object-cover"
                />
              </div>
              <span aria-hidden className="eyelet absolute start-1/2 top-0 -translate-x-1/2 -translate-y-1/2" />
            </div>
          </motion.figure>

          {frame ? (
            <motion.div
              {...setDown(0.45)}
              className="absolute -bottom-6 start-0 w-[min(17rem,78%)] -rotate-2 sm:start-[-1.5rem] lg:-bottom-8 lg:start-[-3rem]"
            >
              <Link
                href={`/produit/${frame.slug}`}
                className="group relative block bg-paper p-4 pt-6 text-ink shadow-[0_18px_30px_-18px_rgb(0_0_0/0.7)] transition-transform duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1"
              >
                <span aria-hidden className="eyelet absolute start-4 top-2.5" />
                <span className="block text-[1.125rem] font-semibold leading-tight tracking-[-0.01em]">{frame.name}</span>
                {frame.brand ? <span className="mt-0.5 block text-sm text-stone">{frame.brand.name}</span> : null}
                <span className="mt-3 flex items-end justify-between gap-3 border-t border-line pt-3">
                  <span className="figure text-stone">
                    {code ? <span className="block text-ink">{code}</span> : null}
                    <span className="block">Réf. {frame.reference}</span>
                  </span>
                  <span className="figure text-[0.875rem] text-ink">{formatPrice(frame.effective_price, currency)}</span>
                </span>
                <span className="mt-3 inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-accent-ink">
                  Voir la monture <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={2.25} />
                </span>
              </Link>
            </motion.div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
