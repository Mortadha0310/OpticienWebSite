"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CameraOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { EASE } from "@/components/site/motion";
import { WorkshopTag } from "@/components/site/workshop-tag";
import { FrameArt, FRAME_FIT, FRAME_VIEWBOX } from "@/features/tryon/frame-art";
import type { TryOnFrame } from "@/features/tryon/frame-spec";
import {
  Mannequin,
  MANNEQUIN,
  MANNEQUIN_EYES,
  type MannequinModel,
} from "@/features/tryon/mannequin";
import {
  detectFace,
  loadFaceApi,
  type FaceGeometry,
} from "@/features/tryon/face-detect";
import { cn, formatPrice } from "@/lib/utils";

const SW = MANNEQUIN.width;
const SH = MANNEQUIN.height;
const LENS_SPAN = FRAME_VIEWBOX.rightX - FRAME_VIEWBOX.leftX;
const MODEL_GEOMETRY: FaceGeometry = {
  left: MANNEQUIN_EYES.left,
  right: MANNEQUIN_EYES.right,
  jaw: [],
  browMid: { x: 200, y: 196 },
  chin: { x: 200, y: 364 },
};
const modelFor = (f: TryOnFrame | undefined): MannequinModel =>
  f?.gender === "homme" ? "homme" : "femme";
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

type Status = { tone: "info" | "error"; text: string } | null;

/** Every visible string of the hero try-on, so the same component can speak French or English. */
export const HERO_TRYON_FR = {
  noCamera:
    "La caméra n’est pas disponible ici. Essayez la page d’essayage avec une photo.",
  allow: "Autorisez la caméra : l’image reste sur votre appareil.",
  placeFace:
    "Placez votre visage face à l’écran, puis faites défiler les montures.",
  denied:
    "Caméra refusée. Autorisez-la dans votre navigateur, ou essayez sur le modèle.",
  failed:
    "La caméra n’a pas pu démarrer. Essayez sur le modèle, ou avec une photo sur la page d’essayage.",
  cameraLabel: "Votre caméra",
  onFace: (name: string) => `Monture ${name} posée sur le visage`,
  stop: "Arrêter",
  viewFrame: "Voir la monture",
  slideHint: "Faites glisser pour changer de monture",
  railLabel: "Montures à essayer",
  prev: "Monture précédente",
  next: "Monture suivante",
  fullTryOn: "Ajuster la taille, essai complet",
  backToModel: "Revenir au modèle",
  opening: "Ouverture de la caméra…",
  tryCamera: "Essayer avec ma caméra",
  privacy: "Analysé sur votre appareil, rien n’est envoyé.",
};
export type HeroTryOnCopy = typeof HERO_TRYON_FR;

/**
 * The first viewport's try-on: a print pinned on the bench showing the model
 * (or, once allowed, the visitor's camera) wearing the frame that sits under
 * the brass marker of a horizontal rail. Scrolling the rail changes the frame.
 */
export function HeroTryOn({
  frames,
  currency,
  copy: t = HERO_TRYON_FR,
  priceLocale = "fr-FR",
  links = true,
}: {
  frames: TryOnFrame[];
  currency: string;
  copy?: HeroTryOnCopy;
  priceLocale?: string;
  /** Link the tag to the product page and offer the full try-on page (French site only). */
  links?: boolean;
}) {
  const reduce = useReducedMotion();
  const [index, setIndex] = React.useState(0);
  const [camera, setCamera] = React.useState(false);
  const [tracked, setTracked] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [status, setStatus] = React.useState<Status>(null);
  const [media, setMedia] = React.useState<{ w: number; h: number }>({
    w: SW,
    h: SH,
  });
  const [geometry, setGeometry] = React.useState<FaceGeometry>(MODEL_GEOMETRY);

  const railRef = React.useRef<HTMLDivElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const loopRef = React.useRef<number | null>(null);
  const scrollRaf = React.useRef<number | null>(null);

  const frame = frames[index];
  const model = modelFor(frame);

  /* ----------------------------------------------------------- the rail */
  const centreOn = React.useCallback(
    (i: number, smooth = true) => {
      const rail = railRef.current;
      const item = rail?.children[i] as HTMLElement | undefined;
      if (!rail || !item) return;
      rail.scrollTo({
        left: item.offsetLeft - (rail.clientWidth - item.clientWidth) / 2,
        behavior: smooth && !reduce ? "smooth" : "auto",
      });
    },
    [reduce],
  );

  const onRailScroll = () => {
    if (scrollRaf.current) cancelAnimationFrame(scrollRaf.current);
    scrollRaf.current = requestAnimationFrame(() => {
      const rail = railRef.current;
      if (!rail) return;
      const mid = rail.scrollLeft + rail.clientWidth / 2;
      let best = 0;
      let dist = Infinity;
      Array.from(rail.children).forEach((el, i) => {
        const e = el as HTMLElement;
        const d = Math.abs(e.offsetLeft + e.clientWidth / 2 - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      setIndex((cur) => (cur === best ? cur : best));
    });
  };

  const step = (delta: number) =>
    centreOn(clamp(index + delta, 0, frames.length - 1));

  /* ------------------------------------------------------------- camera */
  const stopCamera = React.useCallback(() => {
    if (loopRef.current) cancelAnimationFrame(loopRef.current);
    loopRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);
  React.useEffect(() => stopCamera, [stopCamera]);

  const backToModel = () => {
    stopCamera();
    setCamera(false);
    setMedia({ w: SW, h: SH });
    setGeometry(MODEL_GEOMETRY);
    setStatus(null);
  };

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus({
        tone: "error",
        text: t.noCamera,
      });
      return;
    }
    setBusy(true);
    setStatus({
      tone: "info",
      text: t.allow,
    });
    try {
      stopCamera();
      const [stream] = await Promise.all([
        navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 960 },
            height: { ideal: 720 },
          },
          audio: false,
        }),
        loadFaceApi(),
      ]);
      streamRef.current = stream;
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      setMedia({ w: video.videoWidth || 960, h: video.videoHeight || 720 });
      setGeometry({
        left: {
          x: (video.videoWidth || 960) * 0.43,
          y: (video.videoHeight || 720) * 0.45,
        },
        right: {
          x: (video.videoWidth || 960) * 0.57,
          y: (video.videoHeight || 720) * 0.45,
        },
        jaw: [],
        browMid: { x: 0, y: 0 },
        chin: { x: 0, y: 0 },
      });
      setTracked(false);
      setCamera(true);
      setStatus({
        tone: "info",
        text: t.placeFace,
      });
      let last = 0;
      let found = false;
      const tick = async (time: number) => {
        const v = videoRef.current;
        if (!v || !streamRef.current) return;
        if (time - last > 90 && v.readyState >= 2) {
          last = time;
          try {
            const g = await detectFace(v);
            if (g) {
              setGeometry((prev) => (found ? smooth(prev, g, 0.45) : g));
              if (!found) {
                found = true;
                setTracked(true);
                setStatus(null);
              }
            }
          } catch {
            /* keep the last placement */
          }
        }
        loopRef.current = requestAnimationFrame(tick);
      };
      loopRef.current = requestAnimationFrame(tick);
    } catch (error) {
      stopCamera();
      setCamera(false);
      const denied =
        error instanceof DOMException &&
        (error.name === "NotAllowedError" || error.name === "SecurityError");
      setStatus({
        tone: "error",
        text: denied ? t.denied : t.failed,
      });
    } finally {
      setBusy(false);
    }
  };

  /* ---------------------------------------------------------- placement */
  const g = camera ? geometry : MODEL_GEOMETRY;
  const m: { w: number; h: number } = camera ? media : { w: SW, h: SH };
  const ipd =
    Math.hypot(g.right.x - g.left.x, g.right.y - g.left.y) || m.w * 0.2;
  const baseAngle =
    (Math.atan2(g.right.y - g.left.y, g.right.x - g.left.x) * 180) / Math.PI;
  const mid = { x: (g.left.x + g.right.x) / 2, y: (g.left.y + g.right.y) / 2 };
  const frameW = (ipd / LENS_SPAN) * FRAME_VIEWBOX.width * FRAME_FIT;
  const displayX = camera ? m.w - mid.x : mid.x;
  const angle = camera ? -baseAngle : baseAngle;
  const cover = Math.max(SW / m.w, SH / m.h);
  const k = camera ? clamp((0.21 * SW) / ipd, cover, cover * 4) : cover;
  const ox = clamp(SW / 2 - displayX * k, SW - m.w * k, 0);
  const oy = clamp(MANNEQUIN_EYES.left.y - mid.y * k, SH - m.h * k, 0);

  if (!frames.length) return null;

  return (
    <div className="flex flex-col items-center">
      {/* The print, pinned to the bench */}
      <div className="relative w-[min(100%,calc((100svh-var(--header-h)-25rem)/1.2))] min-w-[17rem] max-w-[27rem]">
        <div className="relative bg-white p-2.5 shadow-[0_28px_40px_-24px_rgb(0_0_0/0.6),0_2px_6px_rgb(0_0_0/0.25)] sm:p-3">
          <div
            className="relative w-full select-none overflow-hidden bg-sand"
            style={{ aspectRatio: `${SW} / ${SH}` }}
          >
            {(["femme", "homme"] as const).map((mm) => (
              <span
                key={mm}
                aria-hidden
                className={cn(
                  "absolute inset-0 transition-opacity duration-500",
                  !camera && mm === model ? "opacity-100" : "opacity-0",
                )}
              >
                <Mannequin
                  model={mm}
                  priority={mm === model}
                  className="h-full w-full"
                />
              </span>
            ))}
            <video
              ref={videoRef}
              playsInline
              muted
              aria-label={t.cameraLabel}
              className={cn(
                "absolute max-w-none -scale-x-100",
                camera ? "block" : "hidden",
              )}
              style={{
                left: `${(ox / SW) * 100}%`,
                top: `${(oy / SH) * 100}%`,
                width: `${((m.w * k) / SW) * 100}%`,
                height: `${((m.h * k) / SH) * 100}%`,
              }}
            />

            {frame && (!camera || tracked) ? (
              <div
                role="img"
                aria-label={t.onFace(frame.name)}
                className="pointer-events-none absolute"
                style={{
                  left: `${((displayX * k + ox) / SW) * 100}%`,
                  top: `${((mid.y * k + oy) / SH) * 100}%`,
                  width: `${((frameW * k) / SW) * 100}%`,
                  aspectRatio: `${FRAME_VIEWBOX.width} / ${FRAME_VIEWBOX.height}`,
                  transform: `translate(-50%, -${(FRAME_VIEWBOX.eyeY / FRAME_VIEWBOX.height) * 100}%) rotate(${angle}deg)`,
                  filter: "drop-shadow(0 5px 5px rgb(0 0 0 / 0.22))",
                }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={frame.id}
                    className="h-full w-full"
                    initial={reduce ? { opacity: 0 } : { y: -16, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    {frame.tryonImage ? (
                      // eslint-disable-next-line @next/next/no-img-element -- transparent overlay asset
                      <img
                        src={frame.tryonImage}
                        alt=""
                        crossOrigin="anonymous"
                        className="h-full w-full object-contain"
                        draggable={false}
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

            {camera ? (
              <button
                type="button"
                onClick={backToModel}
                className="absolute end-2.5 top-2.5 inline-flex h-9 items-center gap-1.5 bg-white/95 px-3 text-[0.8125rem] font-semibold text-ink transition-colors hover:bg-white"
              >
                <CameraOff className="size-4" /> {t.stop}
              </button>
            ) : null}
          </div>
          <span
            aria-hidden
            className="absolute start-1/2 top-0 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent-ink bg-accent"
          />
        </div>

        {/* The measuring tag of the frame being worn */}
        {frame ? (
          <div className="absolute -bottom-9 -start-3 w-[min(16rem,74%)] -rotate-2 sm:-start-8 lg:-start-14">
            <WorkshopTag hole="var(--bench)" className="text-ink">
              <TagLink
                href={links ? `/produit/${frame.slug}` : null}
                className="group block py-3 pe-4"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-[1.0625rem] font-semibold leading-tight">
                    {frame.name}
                  </span>
                  <span className="figure shrink-0 text-[0.875rem]">
                    {formatPrice(frame.price, currency, priceLocale)}
                  </span>
                </span>
                <span className="mt-0.5 flex items-baseline justify-between gap-3 text-sm text-stone">
                  <span className="truncate">
                    {frame.brand ?? frame.shapeLabel}
                  </span>
                  {frame.code ? (
                    <span className="figure shrink-0 whitespace-nowrap">
                      {frame.code}
                    </span>
                  ) : null}
                </span>
                {links ? (
                  <span className="mt-2 inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-accent-ink">
                    {t.viewFrame}{" "}
                    <ArrowRight
                      className="size-3.5 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={2.25}
                    />
                  </span>
                ) : null}
              </TagLink>
            </WorkshopTag>
          </div>
        ) : null}
      </div>

      {/* The rail: slide it, the frame under the brass marker goes on the face */}
      <div className="relative mt-16 w-full max-w-[40rem]">
        <p className="mb-3 text-center text-[0.8125rem] text-on-bench-muted">
          {t.slideHint}
        </p>
        <span
          aria-hidden
          className="absolute start-1/2 z-10 -translate-x-1/2 -translate-y-1 border-x-[7px] border-t-[9px] border-x-transparent border-t-accent"
        />
        <div
          ref={railRef}
          onScroll={onRailScroll}
          role="listbox"
          aria-label={t.railLabel}
          aria-activedescendant={frame ? `hero-rail-${frame.id}` : undefined}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              step(1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              step(-1);
            }
          }}
          className="scrollbar-none flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain px-[calc(50%-4.25rem)] pb-1 pt-2.5 outline-none [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] focus-visible:ring-2 focus-visible:ring-accent"
        >
          {frames.map((f, i) => {
            const active = i === index;
            return (
              <button
                key={f.id}
                id={`hero-rail-${f.id}`}
                type="button"
                role="option"
                aria-selected={active}
                tabIndex={-1}
                onClick={() => centreOn(i)}
                className={cn(
                  "flex w-[8.5rem] shrink-0 snap-center flex-col border-2 bg-white p-2 text-start transition-[border-color,opacity] duration-300",
                  active
                    ? "border-accent"
                    : "border-transparent opacity-75 hover:opacity-100",
                )}
              >
                <span className="flex aspect-[16/7] items-center justify-center bg-paper px-1">
                  {f.tryonImage ? (
                    // eslint-disable-next-line @next/next/no-img-element -- small cut-out preview
                    <img
                      src={f.tryonImage}
                      alt=""
                      className="max-h-full w-full object-contain"
                      loading={i < 6 ? "eager" : "lazy"}
                    />
                  ) : (
                    <FrameArt
                      spec={f.spec}
                      id={`rail-${f.id}`}
                      className="w-full"
                    />
                  )}
                </span>
                <span className="mt-1.5 truncate text-[0.8125rem] font-semibold text-ink">
                  {f.name}
                </span>
                <span className="figure text-[0.75rem] text-stone">
                  {formatPrice(f.price, currency, priceLocale)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={index === 0}
            aria-label={t.prev}
            className="hidden size-12 place-items-center border border-on-bench/30 text-on-bench transition-colors hover:border-on-bench disabled:opacity-35 sm:grid"
          >
            <ArrowLeft className="size-4" />
          </button>
          {camera && links ? (
            <Link
              href={frame ? `/essayage?produit=${frame.slug}` : "/essayage"}
              className="inline-flex h-12 items-center gap-2 border border-on-bench/40 px-5 text-[0.9375rem] font-semibold text-on-bench transition-colors hover:border-on-bench"
            >
              {t.fullTryOn} <ArrowRight className="size-4" />
            </Link>
          ) : camera ? (
            <button
              type="button"
              onClick={backToModel}
              className="inline-flex h-12 items-center gap-2 border border-on-bench/40 px-5 text-[0.9375rem] font-semibold text-on-bench transition-colors hover:border-on-bench"
            >
              <CameraOff className="size-4" /> {t.backToModel}
            </button>
          ) : (
            <button
              type="button"
              onClick={startCamera}
              disabled={busy}
              className="inline-flex h-12 items-center gap-2 bg-accent px-6 text-[0.9375rem] font-semibold text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)] transition-colors hover:bg-[#c99a4c] disabled:opacity-80"
            >
              {busy ? (
                <Loader2 className="size-[18px] animate-spin" />
              ) : (
                <Camera className="size-[18px]" />
              )}
              {busy ? t.opening : t.tryCamera}
            </button>
          )}
          <button
            type="button"
            onClick={() => step(1)}
            disabled={index === frames.length - 1}
            aria-label={t.next}
            className="hidden size-12 place-items-center border border-on-bench/30 text-on-bench transition-colors hover:border-on-bench disabled:opacity-35 sm:grid"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {status ? (
            <motion.p
              key={status.text}
              role="status"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={cn(
                "mx-auto mt-4 max-w-md border px-3.5 py-2 text-center text-[0.8125rem] leading-snug text-on-bench",
                status.tone === "error"
                  ? "border-[#e0a093]"
                  : "border-[var(--bench-line-strong)]",
              )}
            >
              {status.text}
            </motion.p>
          ) : (
            <motion.p
              key="privacy"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mt-4 flex items-center justify-center gap-2 text-[0.8125rem] text-on-bench-muted"
            >
              <ShieldCheck
                className="size-4 shrink-0 text-accent"
                strokeWidth={1.75}
              />
              {t.privacy}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function TagLink({
  href,
  className,
  children,
}: {
  href: string | null;
  className?: string;
  children: React.ReactNode;
}) {
  return href ? (
    <Link href={href} className={className}>
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}

function smooth(
  prev: FaceGeometry,
  next: FaceGeometry,
  k: number,
): FaceGeometry {
  const mix = (a: { x: number; y: number }, b: { x: number; y: number }) => ({
    x: a.x + (b.x - a.x) * k,
    y: a.y + (b.y - a.y) * k,
  });
  return {
    left: mix(prev.left, next.left),
    right: mix(prev.right, next.right),
    jaw: next.jaw,
    browMid: mix(prev.browMid, next.browMid),
    chin: mix(prev.chin, next.chin),
  };
}
