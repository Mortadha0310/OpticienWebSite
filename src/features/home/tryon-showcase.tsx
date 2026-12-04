"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Camera, ImageUp, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EASE } from "@/components/site/motion";
import { WorkshopTag } from "@/components/site/workshop-tag";
import { Mannequin, MANNEQUIN, type MannequinModel } from "@/features/tryon/mannequin";
import { frameOnModelStyle } from "@/features/tryon/model-wearing";
import type { TryOnFrame } from "@/features/tryon/frame-spec";
import { cn, formatPrice } from "@/lib/utils";

const modelFor = (f: TryOnFrame): MannequinModel => (f.gender === "homme" ? "homme" : "femme");

/**
 * "Essayez avant de venir": a few frames from the tray and the model wearing
 * the one picked, as a print pinned beside them. One click swaps the frame;
 * the try-on page does the rest with the visitor's own face.
 */
export function TryOnShowcase({ frames, currency }: { frames: TryOnFrame[]; currency: string }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = React.useState(0);
  const frame = frames[index];
  if (!frame?.tryonImage) return null;
  const model = modelFor(frame);

  return (
    <section aria-labelledby="tryon-showcase-title" className="overflow-hidden border-b border-line bg-sand py-20 md:py-28">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="lg:col-span-6 xl:col-span-5">
          <h2 id="tryon-showcase-title" className="display-lg max-w-[14ch]">
            Essayez-les avant de venir
          </h2>
          <p className="mt-6 max-w-[46ch] text-[1.0625rem] leading-relaxed text-stone">
            Choisissez une monture : elle se pose sur le visage, à sa taille. Faites ensuite l’essai sur le vôtre, avec la caméra ou une
            photo, puis venez la faire ajuster à l’atelier.
          </p>

          <ul className="mt-10 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4" aria-label="Montures à essayer">
            {frames.map((f, i) => {
              const active = i === index;
              return (
                <li key={f.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setIndex(i)}
                    className={cn(
                      "flex w-full flex-col border-2 bg-white p-2.5 text-start transition-colors duration-300",
                      active ? "border-ink" : "border-transparent hover:border-line",
                    )}
                  >
                    <span className="flex aspect-[16/7] items-center justify-center bg-paper px-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element -- transparent cut-out preview */}
                      <img src={f.tryonImage ?? ""} alt="" className="max-h-full w-full object-contain" />
                    </span>
                    <span className="mt-2 truncate text-[0.875rem] font-semibold">{f.name}</span>
                    <span className="figure text-[0.75rem] text-stone">{formatPrice(f.price, currency)}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button asChild variant="brass" size="lg">
              <Link href={`/essayage?produit=${frame.slug}`}>
                Essayer sur mon visage <ArrowRight />
              </Link>
            </Button>
            <ul className="flex items-center gap-4 text-[0.8125rem] text-stone" aria-label="Trois façons d’essayer">
              <li className="inline-flex items-center gap-1.5">
                <Camera className="size-4" strokeWidth={1.75} /> Caméra
              </li>
              <li className="inline-flex items-center gap-1.5">
                <ImageUp className="size-4" strokeWidth={1.75} /> Photo
              </li>
              <li className="inline-flex items-center gap-1.5">
                <UserRound className="size-4" strokeWidth={1.75} /> Modèle
              </li>
            </ul>
          </div>
        </div>

        {/* The print, pinned, with the frame's measuring tag */}
        <div className="relative lg:col-span-6 xl:col-span-6 xl:col-start-7">
          <div className="relative mx-auto max-w-[26rem] -rotate-1 lg:max-w-[28rem]">
            <div className="relative bg-white p-2.5 shadow-[0_22px_34px_-24px_rgb(0_0_0/0.45)] sm:p-3">
              <Link
                href={`/essayage?produit=${frame.slug}`}
                aria-label={`Essayer ${frame.name} sur votre visage`}
                className="relative block overflow-hidden bg-paper"
                style={{ aspectRatio: `${MANNEQUIN.width} / ${MANNEQUIN.height}` }}
              >
                {(["femme", "homme"] as const).map((m) => (
                  <span
                    key={m}
                    aria-hidden
                    className={cn(
                      "absolute inset-0 transition-opacity duration-500",
                      m === model ? "opacity-100" : "opacity-0",
                    )}
                  >
                    <Mannequin model={m} className="h-full w-full" />
                  </span>
                ))}
                <span className="absolute" style={frameOnModelStyle}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.img
                      key={frame.id}
                      src={frame.tryonImage}
                      alt=""
                      className="h-full w-full object-contain"
                      initial={reduce ? { opacity: 0 } : { y: -18, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.15 } }}
                      transition={{ duration: 0.55, ease: EASE }}
                    />
                  </AnimatePresence>
                </span>
              </Link>
              <span
                aria-hidden
                className="absolute start-1/2 top-0 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent-ink bg-accent"
              />
            </div>

            <div className="absolute -bottom-8 end-[-0.5rem] w-[min(17rem,80%)] rotate-2 sm:end-[-2rem]">
              <WorkshopTag hole="var(--sand)">
                <div className="py-3.5 pe-4" aria-live="polite">
                  <p className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-[1.0625rem] font-semibold leading-tight">{frame.name}</span>
                    <span className="figure shrink-0 text-[0.875rem] text-ink">{formatPrice(frame.price, currency)}</span>
                  </p>
                  <p className="mt-0.5 flex items-baseline justify-between gap-3 text-sm text-stone">
                    <span className="truncate">{[frame.brand, frame.shapeLabel].filter(Boolean).join(" · ")}</span>
                    {frame.code ? <span className="figure shrink-0 whitespace-nowrap">{frame.code}</span> : null}
                  </p>
                </div>
              </WorkshopTag>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
