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
import { HeroTryOn } from "./hero-tryon";
import type { TryOnFrame } from "@/features/tryon/frame-spec";
import { BenchMat } from "@/components/site/bench-mat";
import { WorkshopTag } from "@/components/site/workshop-tag";
import { Mannequin } from "@/features/tryon/mannequin";
import { frameOnModelStyle } from "@/features/tryon/model-wearing";

/**
 * The bench: headline, a working booking ticket, and one real frame laid on
 * the mat with its measuring tag.
 */
export function Hero({
  content,
  storeName,
  frame,
  frames = [],
  currency,
  whatsappHref,
  demo = false,
}: {
  content: HeroContent;
  storeName: string;
  frame: ProductCard | null;
  frames?: TryOnFrame[];
  currency: string;
  whatsappHref: string | null;
  demo?: boolean;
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
    <section
      data-hero
      aria-label={storeName}
      className="bench relative isolate overflow-hidden"
    >
      <BenchMat id="hero-mat" />
      <div className="container-x grid gap-10 pb-16 pt-[calc(var(--header-h)+2.5rem)] md:pb-24 lg:min-h-[min(92svh,860px)] lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-[calc(var(--header-h)+2rem)]">
        <div
          className={
            frames.length ? "max-lg:contents lg:col-span-5" : "lg:col-span-7"
          }
        >
          <div className="order-1">
            <h1 className="display-xl max-w-[13ch] text-on-bench">
              {lines.map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </h1>
            {content.subtitle ? (
              <p className="mt-7 max-w-[46ch] text-[1.0625rem] leading-relaxed text-on-bench-muted md:text-lg">
                {content.subtitle}
              </p>
            ) : null}
          </div>
          <div className="order-3 flex flex-wrap lg:mt-9 items-center gap-x-7 gap-y-3 text-[0.9375rem] font-semibold">
            {content.secondary_cta_label && content.secondary_cta_href ? (
              <Link
                href={content.secondary_cta_href}
                className="inline-flex items-center gap-1.5 underline decoration-accent decoration-2 underline-offset-[0.35em] transition-colors hover:decoration-on-bench"
              >
                {content.secondary_cta_label}
                <ArrowRight className="size-4" strokeWidth={2} />
              </Link>
            ) : null}
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 underline decoration-accent decoration-2 underline-offset-[0.35em] transition-colors hover:decoration-on-bench"
            >
              Prendre rendez-vous
              <ArrowRight className="size-4" strokeWidth={2} />
            </Link>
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

        {frames.length ? (
          <motion.div
            {...setDown(0.15)}
            className="order-2 min-w-0 lg:col-span-7"
          >
            <HeroTryOn frames={frames} currency={currency} />
          </motion.div>
        ) : (
          <div className="relative lg:col-span-5">
            <motion.figure
              {...setDown(0.15)}
              className="relative mx-auto max-w-md lg:max-w-none"
            >
              {/* The print laid on the mat */}
              <div className="relative bg-white p-2.5 shadow-[0_28px_40px_-24px_rgb(0_0_0/0.6),0_2px_6px_rgb(0_0_0/0.25)]">
                {frame?.tryon_image_url ? (
                  <Link
                    href={`/essayage?produit=${frame.slug}`}
                    aria-label={`Essayer ${frame.name} sur votre visage`}
                    className="relative block aspect-[5/6] overflow-hidden bg-sand"
                  >
                    <Mannequin
                      model={frame.gender === "homme" ? "homme" : "femme"}
                      priority
                      className="absolute inset-0 h-full w-full"
                    />
                    <span className="absolute" style={frameOnModelStyle}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- transparent overlay asset */}
                      <img
                        src={frame.tryon_image_url}
                        alt=""
                        className="h-full w-full object-contain"
                      />
                    </span>
                  </Link>
                ) : (
                  <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                    <SmartImage
                      src={photo}
                      alt={
                        frame
                          ? `${frame.name}${frame.brand ? ` — ${frame.brand.name}` : ""}`
                          : storeName
                      }
                      fill
                      priority
                      sizes="(min-width:1024px) 38vw, 90vw"
                      quality={85}
                      className="object-cover"
                    />
                  </div>
                )}
                <span
                  aria-hidden
                  className="absolute start-1/2 top-0 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent-ink bg-accent"
                />
              </div>
            </motion.figure>

            {frame ? (
              <motion.div
                {...setDown(0.45)}
                className="absolute -bottom-7 start-0 w-[min(19rem,86%)] -rotate-2 sm:start-[-1.5rem] lg:-bottom-9 lg:start-[-3.5rem]"
              >
                <WorkshopTag hole="var(--bench)" className="text-ink">
                  <Link
                    href={`/produit/${frame.slug}`}
                    className="group block py-4 pe-5"
                  >
                    <span className="block text-[1.125rem] font-semibold leading-tight tracking-[-0.01em]">
                      {frame.name}
                    </span>
                    {frame.brand ? (
                      <span className="mt-0.5 block text-sm text-stone">
                        {frame.brand.name}
                      </span>
                    ) : null}
                    <span className="mt-3 flex items-end justify-between gap-3 border-t border-line pt-3">
                      <span className="figure text-stone">
                        {code ? (
                          <span className="block text-ink">{code}</span>
                        ) : null}
                        <span className="block">Réf. {frame.reference}</span>
                      </span>
                      <span className="text-end">
                        <span className="figure block text-[0.875rem] text-ink">
                          {formatPrice(frame.effective_price, currency)}
                        </span>
                        {demo ? (
                          <span className="block text-[0.75rem] text-stone">
                            prix d’exemple
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <span className="mt-3 inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-accent-ink">
                      Voir la monture{" "}
                      <ArrowRight
                        className="size-3.5 transition-transform group-hover:translate-x-0.5"
                        strokeWidth={2.25}
                      />
                    </span>
                  </Link>
                </WorkshopTag>
              </motion.div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
