"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import { EASE, LineReveal } from "@/components/site/motion";
import { Button } from "@/components/ui/button";
import type { HeroContent } from "@/lib/validation/homepage";

export function Hero({ content, storeName }: { content: HeroContent; storeName: string }) {
  const ref = React.useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const insetY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const title = content.title || storeName;

  return (
    <section
      ref={ref}
      data-hero
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink text-white"
      aria-label="Présentation"
    >
      <motion.div className="absolute inset-0 -z-10" style={{ y: imageY }}>
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.15, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2.2, ease: EASE }}
        >
          {content.image_url ? (
            <SmartImage
              src={content.image_url}
              alt=""
              fill
              priority
              sizes="100vw"
              quality={85}
              className="object-cover"
              fallbackClassName="bg-ink text-white/10"
            />
          ) : null}
        </motion.div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.38)_0%,rgba(0,0,0,0.05)_30%,rgba(0,0,0,0.1)_55%,rgba(0,0,0,0.62)_100%)]" />
      </motion.div>

      {/* Vertical editorial label */}
      <motion.p
        className="eyebrow pointer-events-none absolute start-[var(--gutter)] top-1/2 hidden origin-left -translate-y-1/2 -rotate-90 text-white/70 xl:block"
        style={{ x: "-0.5rem" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 1 }}
      >
        {content.eyebrow || storeName}
      </motion.p>

      {content.secondary_image_url ? (
        <motion.div
          className="absolute end-[var(--gutter)] top-[22%] hidden w-[17vw] max-w-[280px] lg:block"
          style={{ y: insetY }}
          initial={{ clipPath: "inset(100% 0 0 0)" }}
          animate={{ clipPath: "inset(0% 0 0 0)" }}
          transition={{ delay: 0.9, duration: 1.4, ease: EASE }}
        >
          <div className="relative aspect-[3/4] overflow-hidden">
            <SmartImage src={content.secondary_image_url} alt="" fill sizes="280px" className="object-cover" />
          </div>
          <p className="label-xs mt-3 text-white/70">N° 01 — {content.eyebrow || "Sélection"}</p>
        </motion.div>
      ) : null}

      <motion.div style={{ y: textY, opacity: fade }} className="container-x relative mt-auto pb-14 pt-40 md:pb-20">
        <motion.p
          className="eyebrow text-white/80"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1, ease: EASE }}
        >
          {content.eyebrow}
        </motion.p>
        <LineReveal
          as="h1"
          text={title}
          animateOnMount
          delay={0.55}
          className="display-xl mt-6 max-w-[12ch] text-balance"
          italicLines={[1]}
        />
        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-12 md:items-end">
          <motion.p
            className="max-w-md text-[1.0625rem] leading-relaxed text-white/85 md:col-span-5"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.05, duration: 1, ease: EASE }}
          >
            {content.subtitle}
          </motion.p>
          <motion.div
            className="flex flex-col gap-3 sm:flex-row md:col-span-7 md:justify-end"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 1, ease: EASE }}
          >
            {content.primary_cta_label && content.primary_cta_href ? (
              <Button asChild variant="light" size="lg">
                <Link href={content.primary_cta_href}>
                  {content.primary_cta_label}
                  <ArrowRight className="transition-transform duration-500 group-hover/btn:translate-x-1" />
                </Link>
              </Button>
            ) : null}
            {content.secondary_cta_label && content.secondary_cta_href ? (
              <Button asChild variant="outline-light" size="lg">
                <Link href={content.secondary_cta_href}>{content.secondary_cta_label}</Link>
              </Button>
            ) : null}
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        className="pointer-events-none absolute bottom-6 start-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/60 md:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 1 }}
        aria-hidden
      >
        <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}>
          <ArrowDown className="size-4" strokeWidth={1.2} />
        </motion.span>
      </motion.div>
    </section>
  );
}
