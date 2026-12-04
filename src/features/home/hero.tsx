"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ScanFace } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/social";
import { EASE } from "@/components/site/motion";
import { cn, formatPrice } from "@/lib/utils";
import type { HeroContent } from "@/lib/validation/homepage";
import { FrameArt } from "@/features/tryon/frame-art";
import { frameOnModelStyle } from "@/features/tryon/model-wearing";
import {
  Mannequin,
  MANNEQUIN,
  MANNEQUIN_MODELS,
  type MannequinModel,
} from "@/features/tryon/mannequin";
import type { TryOnFrame } from "@/features/tryon/frame-spec";

/** Old default copy that belonged to earlier designs: replaced by this one's. */
const LEGACY_CTA = new Set(["Réserver un essai"]);

/**
 * The fitting mirror: headline and the two actions on the left; on the right an
 * oval mirror on its stand where a photographed model wears real catalogue frames,
 * swapped with the chips below it.
 */
export function Hero({
  content,
  storeName,
  frames,
  currency,
  whatsappHref,
  demo = false,
}: {
  content: HeroContent;
  storeName: string;
  frames: TryOnFrame[];
  currency: string;
  whatsappHref: string | null;
  demo?: boolean;
}) {
  const reduce = useReducedMotion();
  const title = content.title || storeName;
  const lines = title.split("\n").filter(Boolean);
  const [index, setIndex] = React.useState(0);
  const frame = frames[index] ?? null;
  // The model follows the frame: a men's frame on him, a women's frame on her;
  // unisex and kids' frames keep whoever is already wearing the last one.
  const [model, setModel] = React.useState<MannequinModel>(
    frames[0]?.gender === "homme" ? "homme" : "femme",
  );
  const pick = (i: number) => {
    setIndex(i);
    const g = frames[i]?.gender;
    if (g === "homme" || g === "femme") setModel(g);
  };
  const ctaLabel =
    content.primary_cta_label && !LEGACY_CTA.has(content.primary_cta_label)
      ? content.primary_cta_label
      : "Essayer sur mon visage";
  const ctaHref =
    content.primary_cta_href && !LEGACY_CTA.has(content.primary_cta_label ?? "")
      ? content.primary_cta_href
      : "/essayage";

  return (
    <section
      data-hero
      aria-label={storeName}
      className="relative isolate overflow-hidden"
    >
      <div className="container-x grid gap-8 pb-16 pt-[calc(var(--header-h)+1.75rem)] sm:gap-12 sm:pt-[calc(var(--header-h)+2.5rem)] md:pb-24 lg:min-h-[min(94svh,900px)] lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-[calc(var(--header-h)+1.5rem)]">
        <div className="lg:col-span-6 xl:col-span-7">
          <h1 className="display-xl max-w-[13ch]">
            {lines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h1>
          {content.subtitle ? (
            <p className="mt-7 max-w-[46ch] text-[1.0625rem] leading-relaxed text-stone max-sm:hidden md:text-lg">
              {content.subtitle}
            </p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center gap-2 sm:mt-10 sm:gap-3">
            <Link
              href={
                frame && ctaHref === "/essayage"
                  ? `/essayage?produit=${frame.slug}`
                  : ctaHref
              }
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-accent px-6 sm:h-14 sm:px-7 text-[1rem] font-semibold text-white shadow-[0_14px_30px_-14px_rgb(43_68_232/0.8)] transition-colors hover:bg-accent-ink"
            >
              <ScanFace className="size-5" strokeWidth={1.75} />
              {ctaLabel}
            </Link>
            <Link
              href={content.secondary_cta_href || "/boutique"}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-line bg-white px-6 sm:h-14 sm:px-7 text-[1rem] font-semibold text-ink transition-colors hover:border-ink/40"
            >
              {content.secondary_cta_label || "Voir les montures"}
              <ArrowRight className="size-4" strokeWidth={2} />
            </Link>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.875rem] text-stone max-sm:hidden">
            <span>Caméra ou photo, analysée sur votre appareil</span>
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-semibold text-ink hover:text-accent-ink"
              >
                <WhatsAppIcon className="size-4" /> Écrire sur WhatsApp
              </a>
            ) : null}
          </div>
        </div>

        <div className="lg:col-span-6 xl:col-span-5">
          <figure className="mx-auto w-full max-w-[15rem] sm:max-w-[26rem]">
            {/* The mirror on its stand */}
            <motion.div
              initial={reduce ? false : { y: 16 }}
              animate={{ y: 0 }}
              transition={{ duration: 1, ease: EASE }}
              className="relative"
            >
              <div className="rounded-[50%] bg-white p-3 shadow-[0_40px_70px_-40px_rgb(15_18_22/0.55),0_2px_4px_rgb(15_18_22/0.08)]">
                <div
                  className="mirror-glass relative overflow-hidden rounded-[50%]"
                  style={{
                    aspectRatio: `${MANNEQUIN.width} / ${MANNEQUIN.height}`,
                  }}
                >
                  {MANNEQUIN_MODELS.map((m) => (
                    <Mannequin
                      key={m.id}
                      model={m.id}
                      priority={m.id === model}
                      className={cn(
                        "absolute inset-0 h-full w-full transition-opacity duration-700 ease-out",
                        m.id === model ? "opacity-100" : "opacity-0",
                      )}
                    />
                  ))}
                  {frame ? (
                    <div className="absolute" style={frameOnModelStyle}>
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.div
                          key={frame.id}
                          className="h-full w-full"
                          initial={
                            reduce ? { opacity: 0 } : { y: -28, opacity: 0 }
                          }
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ opacity: 0, transition: { duration: 0.15 } }}
                          transition={{ duration: 0.6, ease: EASE }}
                        >
                          {frame.tryonImage ? (
                            // eslint-disable-next-line @next/next/no-img-element -- transparent overlay asset
                            <img
                              src={frame.tryonImage}
                              alt=""
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <FrameArt
                              spec={frame.spec}
                              id={`hero-${frame.id}`}
                              className="h-full w-full"
                            />
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  ) : null}
                  <span aria-hidden className="mirror-sweep" />
                </div>
              </div>
              <span
                aria-hidden
                className="mx-auto block h-7 w-3 bg-gradient-to-b from-[#c9cfd6] to-[#aeb6bf]"
              />
              <span
                aria-hidden
                className="mx-auto block h-2.5 w-36 rounded-full bg-[#aeb6bf]"
              />
            </motion.div>

            {frame ? (
              <figcaption className="mt-6 flex items-end justify-between gap-4 border-t border-line pt-4">
                <span className="min-w-0">
                  <Link
                    href={`/produit/${frame.slug}`}
                    className="block truncate text-[1.0625rem] font-semibold leading-tight hover:text-accent-ink"
                  >
                    {frame.name}
                  </Link>
                  <span className="mt-0.5 block text-sm text-stone sm:truncate">
                    {[frame.brand, frame.shapeLabel]
                      .filter(Boolean)
                      .join(" · ")}
                    {frame.code ? (
                      <span className="figure ms-2 text-ink">{frame.code}</span>
                    ) : null}
                  </span>
                </span>
                <span className="shrink-0 text-end">
                  <span className="figure block text-[0.9375rem] text-ink">
                    {formatPrice(frame.price, currency)}
                  </span>
                  {demo ? (
                    <span className="block text-[0.75rem] text-stone">
                      prix d’exemple
                    </span>
                  ) : null}
                </span>
              </figcaption>
            ) : null}

            {frames.length > 1 ? (
              <div
                role="group"
                aria-label="Changer de monture"
                className="mt-4 grid grid-cols-4 gap-2"
              >
                {frames.map((f, i) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => pick(i)}
                    aria-pressed={i === index}
                    aria-label={`Essayer ${f.name} sur le modèle`}
                    className={cn(
                      "flex aspect-[16/9] items-center justify-center rounded-xl border bg-white px-2 transition-[border-color,box-shadow]",
                      i === index
                        ? "border-accent shadow-[0_0_0_3px_var(--tint)]"
                        : "border-transparent hover:border-line",
                    )}
                  >
                    {f.tryonImage ? (
                      // eslint-disable-next-line @next/next/no-img-element -- small overlay preview
                      <img
                        src={f.tryonImage}
                        alt=""
                        className="max-h-full w-full object-contain"
                      />
                    ) : (
                      <FrameArt
                        spec={f.spec}
                        id={`hero-chip-${f.id}`}
                        className="w-full"
                      />
                    )}
                  </button>
                ))}
              </div>
            ) : null}
          </figure>
          {content.subtitle ? (
            <p className="mt-8 text-[1rem] leading-relaxed text-stone sm:hidden">
              {content.subtitle}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
