"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ProductCard, type CardContext } from "@/features/catalog/product-card";
import type { ProductCard as ProductCardType } from "@/types/models";
import { cn } from "@/lib/utils";

/**
 * Touch-friendly carousel: native scroll-snap for swipe/inertia, arrow buttons
 * and a spring-animated progress bar for desktop.
 */
export function ProductCarousel({ products, ctx, label }: { products: ProductCardType[]; ctx: CardContext; label: string }) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(true);
  const progress = useMotionValue(0);
  const smooth = useSpring(progress, { stiffness: 120, damping: 24 });
  const [thumb, setThumb] = React.useState(0.25);
  const barX = useTransform(smooth, (v) => `${v * (1 / thumb - 1) * 100}%`);

  const update = React.useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const pos = Math.abs(el.scrollLeft);
    progress.set(max > 0 ? pos / max : 0);
    setThumb(el.scrollWidth > 0 ? Math.min(1, el.clientWidth / el.scrollWidth) : 1);
    setCanPrev(pos > 4);
    setCanNext(pos < max - 4);
  }, [progress]);

  React.useEffect(() => {
    update();
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-slide]");
    const step = card ? card.offsetWidth + 24 : el.clientWidth * 0.8;
    const rtl = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollBy({ left: step * dir * rtl, behavior: "smooth" });
  };

  return (
    <div role="region" aria-roledescription="carrousel" aria-label={label}>
      <div
        ref={trackRef}
        onScroll={update}
        className="scrollbar-none -mx-[var(--gutter)] flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] pb-2"
      >
        {products.map((product, i) => (
          <div
            key={product.id}
            data-slide
            className="w-[72vw] shrink-0 snap-start sm:w-[44vw] md:w-[31vw] lg:w-[23vw] 2xl:w-[340px]"
            aria-roledescription="diapositive"
            aria-label={`${i + 1} / ${products.length}`}
          >
            <ProductCard product={product} ctx={ctx} sizes="(min-width:1024px) 23vw, (min-width:640px) 44vw, 72vw" />
          </div>
        ))}
      </div>
      <div className="mt-10 flex items-center gap-8">
        <div className="relative h-px flex-1 overflow-hidden bg-line" aria-hidden>
          <motion.span className="absolute inset-y-0 start-0 block rounded-full bg-accent" style={{ width: `${thumb * 100}%`, x: barX }} />
        </div>
        <div className="flex gap-2">
          <CarouselButton onClick={() => scrollBy(-1)} disabled={!canPrev} label="Précédent">
            <ArrowLeft className="size-4 rtl:rotate-180" strokeWidth={1.4} />
          </CarouselButton>
          <CarouselButton onClick={() => scrollBy(1)} disabled={!canNext} label="Suivant">
            <ArrowRight className="size-4 rtl:rotate-180" strokeWidth={1.4} />
          </CarouselButton>
        </div>
      </div>
    </div>
  );
}

function CarouselButton({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "grid size-12 place-items-center rounded-full border border-ink/80 transition-colors duration-500 hover:bg-ink hover:text-white",
        "disabled:cursor-default disabled:border-line disabled:text-stone/50 disabled:hover:bg-transparent",
      )}
    >
      {children}
    </button>
  );
}
