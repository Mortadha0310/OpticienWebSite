"use client";

import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Dialog as DialogPrimitive } from "radix-ui";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { SmartImage, ImagePlaceholder } from "@/components/ui/smart-image";
import { EASE } from "@/components/site/motion";
import { cn } from "@/lib/utils";
import { isOptimizableImage } from "@/lib/image-hosts";
import type { ProductImage } from "@/types/models";

export function ProductGallery({
  images,
  name,
  index,
  onIndexChange,
}: {
  images: ProductImage[];
  name: string;
  index: number;
  onIndexChange: (i: number) => void;
}) {
  const [viewer, setViewer] = React.useState(false);
  const mobileTrack = React.useRef<HTMLDivElement>(null);
  const count = images.length;
  const current = images[index] ?? images[0];

  // Keep the mobile swipe track in sync when the index changes elsewhere (colour swatch).
  React.useEffect(() => {
    const el = mobileTrack.current;
    if (!el) return;
    const target = el.children[index] as HTMLElement | undefined;
    if (target && Math.abs(el.scrollLeft - target.offsetLeft) > 4) el.scrollTo({ left: target.offsetLeft, behavior: "smooth" });
  }, [index]);

  if (!count) {
    return (
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-sand">
        <ImagePlaceholder label={name} />
      </div>
    );
  }

  const go = (dir: 1 | -1) => onIndexChange((index + dir + count) % count);

  return (
    <div>
      {/* Mobile: swipeable track */}
      <div className="md:hidden">
        <div
          ref={mobileTrack}
          className="scrollbar-none -mx-[var(--gutter)] flex snap-x snap-mandatory overflow-x-auto"
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / el.clientWidth);
            if (i !== index && i >= 0 && i < count) onIndexChange(i);
          }}
        >
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              className="relative aspect-[5/4] w-full shrink-0 snap-center bg-sand"
              onClick={() => setViewer(true)}
              aria-label={`Agrandir l’image ${i + 1}`}
            >
              <SmartImage src={img.url} alt={img.alt || `${name} — ${i + 1}`} fill priority={i === 0} sizes="100vw" className="object-cover" />
            </button>
          ))}
        </div>
        {count > 1 ? (
          <div className="mt-4 flex justify-center gap-2" aria-hidden>
            {images.map((img, i) => (
              <span key={img.id} className={cn("h-1 w-6 rounded-full transition-colors duration-500", i === index ? "bg-accent" : "bg-line")} />
            ))}
          </div>
        ) : null}
      </div>

      {/* Desktop: thumbnails + zoomable stage */}
      <div className="hidden gap-5 md:grid md:grid-cols-[72px_1fr] lg:grid-cols-[88px_1fr]">
        <ul className="flex flex-col gap-3" aria-label="Miniatures">
          {images.map((img, i) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => onIndexChange(i)}
                aria-label={`Afficher l’image ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  "relative block aspect-[4/5] w-full overflow-hidden rounded-xl bg-sand transition-opacity duration-500",
                  i === index ? "opacity-100 outline outline-2 outline-offset-2 outline-accent" : "opacity-55 hover:opacity-100",
                )}
              >
                <SmartImage src={img.url} alt="" fill sizes="88px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
        <ZoomStage image={current!} name={name} index={index} count={count} onPrev={() => go(-1)} onNext={() => go(1)} onOpen={() => setViewer(true)} />
      </div>

      <FullscreenViewer open={viewer} onOpenChange={setViewer} images={images} name={name} index={index} onIndexChange={onIndexChange} />
    </div>
  );
}

function ZoomStage({
  image,
  name,
  index,
  count,
  onPrev,
  onNext,
  onOpen,
}: {
  image: ProductImage;
  name: string;
  index: number;
  count: number;
  onPrev: () => void;
  onNext: () => void;
  onOpen: () => void;
}) {
  const [zoom, setZoom] = React.useState(false);
  const [origin, setOrigin] = React.useState("50% 50%");

  return (
    <div className="group relative aspect-[4/5] overflow-hidden rounded-3xl bg-sand">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={image.id}
          className="absolute inset-0 cursor-zoom-in"
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          onMouseEnter={() => setZoom(true)}
          onMouseLeave={() => setZoom(false)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setOrigin(`${((e.clientX - rect.left) / rect.width) * 100}% ${((e.clientY - rect.top) / rect.height) * 100}%`);
          }}
          onClick={onOpen}
        >
          <SmartImage
            src={image.url}
            alt={image.alt || `${name} — ${index + 1}`}
            fill
            priority={index === 0}
            sizes="(min-width:1024px) 55vw, 90vw"
            quality={85}
            className="object-cover transition-transform duration-500 ease-out"
            style={{ transform: zoom ? "scale(1.9)" : "scale(1)", transformOrigin: origin }}
          />
        </motion.div>
      </AnimatePresence>

      <button
        type="button"
        onClick={onOpen}
        className="absolute end-4 top-4 grid size-10 place-items-center bg-paper/90 opacity-0 backdrop-blur transition-opacity duration-500 group-hover:opacity-100 focus-visible:opacity-100"
        aria-label="Plein écran"
      >
        <Maximize2 className="size-4" strokeWidth={1.4} />
      </button>
      {count > 1 ? (
        <>
          <div className="absolute bottom-4 start-4 bg-paper/90 px-3 py-1.5 text-xs tabular-nums backdrop-blur">
            {index + 1} / {count}
          </div>
          <div className="absolute bottom-4 end-4 flex gap-2 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
            <button type="button" onClick={onPrev} className="grid size-10 place-items-center bg-paper/90 backdrop-blur" aria-label="Image précédente">
              <ChevronLeft className="size-4 rtl:rotate-180" />
            </button>
            <button type="button" onClick={onNext} className="grid size-10 place-items-center bg-paper/90 backdrop-blur" aria-label="Image suivante">
              <ChevronRight className="size-4 rtl:rotate-180" />
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}

function FullscreenViewer({
  open,
  onOpenChange,
  images,
  name,
  index,
  onIndexChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  images: ProductImage[];
  name: string;
  index: number;
  onIndexChange: (i: number) => void;
}) {
  const count = images.length;
  const [direction, setDirection] = React.useState(1);
  const go = React.useCallback(
    (dir: 1 | -1) => {
      setDirection(dir);
      onIndexChange((index + dir + count) % count);
    },
    [index, count, onIndexChange],
  );

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go]);

  const image = images[index] ?? images[0];

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && image ? (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Content forceMount asChild aria-describedby={undefined}>
              <motion.div
                className="fixed inset-0 z-[60] flex flex-col bg-paper"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <DialogPrimitive.Title className="sr-only">{name}</DialogPrimitive.Title>
                <div className="flex h-16 shrink-0 items-center justify-between px-5">
                  <p className="text-sm tabular-nums text-stone">
                    {index + 1} / {count}
                  </p>
                  <DialogPrimitive.Close className="grid size-11 place-items-center hover:bg-sand" aria-label="Fermer">
                    <X className="size-5" strokeWidth={1.4} />
                  </DialogPrimitive.Close>
                </div>
                <div className="relative flex-1 overflow-hidden">
                  <AnimatePresence initial={false} custom={direction} mode="popLayout">
                    <motion.div
                      key={image.id}
                      custom={direction}
                      className="absolute inset-0 touch-pan-y"
                      initial={{ x: `${direction * 8}%`, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: `${direction * -8}%`, opacity: 0 }}
                      transition={{ duration: 0.6, ease: EASE }}
                      drag={count > 1 ? "x" : false}
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.4}
                      onDragEnd={(_, info) => {
                        if (info.offset.x < -80) go(1);
                        else if (info.offset.x > 80) go(-1);
                      }}
                    >
                      <Image
                        src={image.url}
                        alt={image.alt || name}
                        fill
                        sizes="100vw"
                        quality={85}
                        unoptimized={!isOptimizableImage(image.url)}
                        className="pointer-events-none object-contain"
                        draggable={false}
                      />
                    </motion.div>
                  </AnimatePresence>
                  {count > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => go(-1)}
                        className="absolute start-4 top-1/2 hidden size-12 -translate-y-1/2 place-items-center bg-paper/90 md:grid"
                        aria-label="Image précédente"
                      >
                        <ChevronLeft className="size-5 rtl:rotate-180" />
                      </button>
                      <button
                        type="button"
                        onClick={() => go(1)}
                        className="absolute end-4 top-1/2 hidden size-12 -translate-y-1/2 place-items-center bg-paper/90 md:grid"
                        aria-label="Image suivante"
                      >
                        <ChevronRight className="size-5 rtl:rotate-180" />
                      </button>
                    </>
                  ) : null}
                </div>
                {count > 1 ? (
                  <div className="flex shrink-0 justify-center gap-2 overflow-x-auto p-4">
                    {images.map((img, i) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => {
                          setDirection(i > index ? 1 : -1);
                          onIndexChange(i);
                        }}
                        className={cn("relative aspect-square w-14 shrink-0 overflow-hidden bg-sand", i === index ? "outline outline-1 outline-ink" : "opacity-60")}
                        aria-label={`Image ${i + 1}`}
                      >
                        <SmartImage src={img.url} alt="" fill sizes="56px" className="object-cover" />
                      </button>
                    ))}
                  </div>
                ) : null}
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
