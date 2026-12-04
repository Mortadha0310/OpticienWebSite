"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  Check,
  Download,
  ImageUp,
  Loader2,
  RotateCcw,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { cn, formatPrice, whatsappHref, absoluteUrl } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/icons/social";
import { track } from "@/components/site/tracker";
import { EASE } from "@/components/site/motion";
import { BenchMat } from "@/components/site/bench-mat";
import { WorkshopTag } from "@/components/site/workshop-tag";
import { FrameArt, FRAME_FIT, FRAME_VIEWBOX } from "./frame-art";
import { FACE_SHAPES, type FaceShape, type TryOnFrame } from "./frame-spec";
import {
  Mannequin,
  MANNEQUIN,
  MANNEQUIN_EYES,
  MANNEQUIN_MODELS,
  mannequinSrc,
  type MannequinModel,
} from "./mannequin";
import {
  detectFace,
  estimateFaceShape,
  loadFaceApi,
  type FaceGeometry,
  type Point,
} from "./face-detect";

type Mode = "mannequin" | "camera" | "photo";
interface Adjust {
  dx: number;
  dy: number;
  scale: number;
  rot: number;
}
const NO_ADJUST: Adjust = { dx: 0, dy: 0, scale: 1, rot: 0 };
const LENS_SPAN = FRAME_VIEWBOX.rightX - FRAME_VIEWBOX.leftX; // 130 units = pupil distance

const MANNEQUIN_GEOMETRY: FaceGeometry = {
  left: MANNEQUIN_EYES.left,
  right: MANNEQUIN_EYES.right,
  jaw: [],
  browMid: { x: 200, y: 196 },
  chin: { x: 200, y: 364 },
};

export function TryOnStudio({
  frames,
  initialSlug,
  currency,
  whatsapp,
}: {
  frames: TryOnFrame[];
  initialSlug?: string | null;
  currency: string;
  whatsapp: string | null;
}) {
  const [mode, setMode] = React.useState<Mode>("mannequin");
  const [model, setModel] = React.useState<MannequinModel>("femme");
  const [media, setMedia] = React.useState<{ w: number; h: number }>({
    w: MANNEQUIN.width,
    h: MANNEQUIN.height,
  });
  const [geometry, setGeometry] =
    React.useState<FaceGeometry>(MANNEQUIN_GEOMETRY);
  const [photoUrl, setPhotoUrl] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<{
    tone: "info" | "error" | "ok";
    text: string;
  } | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState<string | null>(
    () =>
      frames.find((f) => f.slug === initialSlug)?.id ?? frames[0]?.id ?? null,
  );
  const [adjust, setAdjust] = React.useState<Adjust>(NO_ADJUST);
  const [faceShape, setFaceShape] = React.useState<FaceShape | null>(null);
  const [detectedShape, setDetectedShape] = React.useState<FaceShape | null>(
    null,
  );
  const [onlySuited, setOnlySuited] = React.useState(false);

  const stageRef = React.useRef<HTMLDivElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const imgRef = React.useRef<HTMLImageElement>(null);
  const overlayRef = React.useRef<HTMLDivElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const loopRef = React.useRef<number | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const selected = frames.find((f) => f.id === selectedId) ?? frames[0] ?? null;
  const shapeInfo =
    FACE_SHAPES.find((s) => s.id === (faceShape ?? detectedShape)) ?? null;
  const visibleFrames =
    onlySuited && shapeInfo
      ? frames.filter((f) => shapeInfo.suits.includes(f.spec.shape))
      : frames;
  const mirrored = mode === "camera";

  /* ---------------------------------------------------------------- media */
  const stopCamera = React.useCallback(() => {
    if (loopRef.current) cancelAnimationFrame(loopRef.current);
    loopRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  React.useEffect(() => stopCamera, [stopCamera]);
  React.useEffect(
    () => () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    },
    [photoUrl],
  );

  const useMannequin = () => {
    stopCamera();
    setMode("mannequin");
    setMedia({ w: MANNEQUIN.width, h: MANNEQUIN.height });
    setGeometry(MANNEQUIN_GEOMETRY);
    setAdjust(NO_ADJUST);
    setStatus(null);
  };

  const startCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus({
        tone: "error",
        text: "La caméra n’est pas disponible sur cet appareil. Importez plutôt une photo.",
      });
      return;
    }
    setBusy(true);
    setStatus({
      tone: "info",
      text: "Autorisez l’accès à la caméra : l’image reste sur votre appareil.",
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
      setMode("camera");
      setAdjust(NO_ADJUST);
      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();
      setMedia({ w: video.videoWidth || 960, h: video.videoHeight || 720 });
      setStatus({
        tone: "info",
        text: "Placez votre visage face à l’écran, bien éclairé.",
      });
      runTracking();
    } catch (error) {
      stopCamera();
      const denied =
        error instanceof DOMException &&
        (error.name === "NotAllowedError" || error.name === "SecurityError");
      setStatus({
        tone: "error",
        text: denied
          ? "Accès à la caméra refusé. Vous pouvez l’autoriser dans votre navigateur, ou importer une photo."
          : "Impossible de démarrer la caméra ou la détection. Importez plutôt une photo.",
      });
      setMode("mannequin");
    } finally {
      setBusy(false);
    }
  };

  const runTracking = () => {
    let last = 0;
    let found = false;
    const tick = async (time: number) => {
      const video = videoRef.current;
      if (!video || !streamRef.current) return;
      if (time - last > 90 && video.readyState >= 2) {
        last = time;
        try {
          const g = await detectFace(video);
          if (g) {
            setGeometry((prev) => smooth(prev, g, found ? 0.45 : 1));
            if (!found) {
              found = true;
              setStatus({
                tone: "ok",
                text: "Visage repéré : ajustez la monture si besoin, ou figez la photo.",
              });
              setDetectedShape(estimateFaceShape(g));
            }
          }
        } catch {
          /* keep the last placement */
        }
      }
      loopRef.current = requestAnimationFrame(tick);
    };
    loopRef.current = requestAnimationFrame(tick);
  };

  /** Freezes the current camera frame into a photo (and stops the camera). */
  const freezeCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);
    // The photo is stored un-mirrored, so the geometry must be flipped too.
    const flip = (p: Point) => ({ x: canvas.width - p.x, y: p.y });
    setGeometry((g) => ({
      left: flip(g.right),
      right: flip(g.left),
      jaw: g.jaw.map(flip),
      browMid: flip(g.browMid),
      chin: flip(g.chin),
    }));
    setAdjust((a) => ({ ...a, dx: -a.dx, rot: -a.rot }));
    stopCamera();
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setPhotoUrl(URL.createObjectURL(blob));
        setMode("photo");
        setStatus({
          tone: "ok",
          text: "Photo figée : changez de monture pour comparer.",
        });
      },
      "image/jpeg",
      0.92,
    );
  };

  const onPhoto = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setStatus({
        tone: "error",
        text: "Choisissez une image (JPEG, PNG, HEIC converti…).",
      });
      return;
    }
    stopCamera();
    setPhotoUrl(URL.createObjectURL(file));
    setMode("photo");
    setAdjust(NO_ADJUST);
    setDetectedShape(null);
    setStatus({ tone: "info", text: "Recherche du visage…" });
    if (fileRef.current) fileRef.current.value = "";
  };

  const onPhotoLoaded = async () => {
    const img = imgRef.current;
    if (!img) return;
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    setMedia({ w, h });
    // Default placement while detecting: centre of the upper third.
    setGeometry({
      left: { x: w * 0.4, y: h * 0.42 },
      right: { x: w * 0.6, y: h * 0.42 },
      jaw: [],
      browMid: { x: w / 2, y: h * 0.36 },
      chin: { x: w / 2, y: h * 0.75 },
    });
    setBusy(true);
    try {
      const g = await detectFace(img, true);
      if (g) {
        setGeometry(g);
        setDetectedShape(estimateFaceShape(g));
        setStatus({
          tone: "ok",
          text: "Visage repéré : la monture est placée sur vos yeux. Ajustez-la à la main si besoin.",
        });
      } else {
        setStatus({
          tone: "error",
          text: "Visage non détecté. Placez la monture à la main (glisser, taille, rotation), ou essayez une photo de face, bien éclairée.",
        });
      }
    } catch {
      setStatus({
        tone: "error",
        text: "La détection n’a pas pu démarrer sur cet appareil : placez la monture à la main.",
      });
    } finally {
      setBusy(false);
    }
  };

  /* ------------------------------------------------------------ placement */
  const ipd =
    Math.hypot(
      geometry.right.x - geometry.left.x,
      geometry.right.y - geometry.left.y,
    ) || media.w * 0.2;
  const baseAngle =
    (Math.atan2(
      geometry.right.y - geometry.left.y,
      geometry.right.x - geometry.left.x,
    ) *
      180) /
    Math.PI;
  const mid = {
    x: (geometry.left.x + geometry.right.x) / 2,
    y: (geometry.left.y + geometry.right.y) / 2,
  };
  const frameW =
    (ipd / LENS_SPAN) * FRAME_VIEWBOX.width * FRAME_FIT * adjust.scale;
  const cx = mid.x + adjust.dx * ipd;
  const cy = mid.y + adjust.dy * ipd;
  const displayX = mirrored ? media.w - cx : cx;
  const angle = (mirrored ? -baseAngle : baseAngle) + adjust.rot;

  // The oval mirror has the mannequin's proportions; photo and camera are
  // cropped into it, zoomed so the eyes sit like the mannequin's, and centred
  // on the face. Stage units: SW × SH.
  const SW = MANNEQUIN.width;
  const SH = MANNEQUIN.height;
  const cover = Math.max(SW / media.w, SH / media.h);
  const k =
    mode === "mannequin" ? cover : clamp((0.21 * SW) / ipd, cover, cover * 4);
  const midX = mirrored ? media.w - mid.x : mid.x;
  const ox = clamp(SW / 2 - midX * k, SW - media.w * k, 0);
  const oy = clamp(
    SH * (MANNEQUIN_EYES.left.y / SH) - mid.y * k,
    SH - media.h * k,
    0,
  );
  const ease =
    mode === "camera"
      ? "none"
      : "left 0.5s var(--ease-out-expo), top 0.5s var(--ease-out-expo), width 0.5s var(--ease-out-expo), height 0.5s var(--ease-out-expo)";
  const mediaBox: React.CSSProperties = {
    left: `${(ox / SW) * 100}%`,
    top: `${(oy / SH) * 100}%`,
    width: `${((media.w * k) / SW) * 100}%`,
    height: `${((media.h * k) / SH) * 100}%`,
    transition: ease,
  };

  const drag = React.useRef<{
    x: number;
    y: number;
    dx: number;
    dy: number;
  } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, dx: adjust.dx, dy: adjust.dy };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || !stageRef.current) return;
    const ratio = SW / (k * stageRef.current.clientWidth);
    const mx = ((e.clientX - drag.current.x) * ratio) / ipd;
    const my = ((e.clientY - drag.current.y) * ratio) / ipd;
    setAdjust((a) => ({
      ...a,
      dx: drag.current!.dx + (mirrored ? -mx : mx),
      dy: drag.current!.dy + my,
    }));
  };
  const onPointerUp = () => {
    drag.current = null;
  };
  const onWheel = (e: React.WheelEvent) => {
    setAdjust((a) => ({
      ...a,
      scale: clamp(a.scale * (e.deltaY < 0 ? 1.03 : 0.97), 0.7, 1.5),
    }));
  };

  const pick = (frame: TryOnFrame) => {
    setSelectedId(frame.id);
    track("product_view", { productId: frame.id });
  };

  /* ------------------------------------------------------------- snapshot */
  const download = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      // The model portraits ship at 2x: export them at that size too.
      const R = mode === "mannequin" ? 2 : 1;
      const canvas = document.createElement("canvas");
      canvas.width = media.w * R;
      canvas.height = media.h * R;
      const ctx = canvas.getContext("2d")!;
      ctx.scale(R, R);
      if (mode === "camera" && videoRef.current) {
        ctx.save();
        ctx.translate(media.w, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(videoRef.current, 0, 0, media.w, media.h);
        ctx.restore();
      } else if (mode === "photo" && imgRef.current) {
        ctx.drawImage(imgRef.current, 0, 0, media.w, media.h);
      } else {
        ctx.drawImage(
          await loadImage(mannequinSrc(model)),
          0,
          0,
          media.w,
          media.h,
        );
      }
      const frameImg = selected.tryonImage
        ? await loadImage(selected.tryonImage)
        : await svgToImage(
            overlayRef.current!.querySelector("svg")!,
            FRAME_VIEWBOX.width * 4,
            FRAME_VIEWBOX.height * 4,
          );
      const fh = (frameW * FRAME_VIEWBOX.height) / FRAME_VIEWBOX.width;
      ctx.save();
      ctx.translate(displayX, cy);
      ctx.rotate((angle * Math.PI) / 180);
      ctx.drawImage(
        frameImg,
        -frameW / 2,
        -fh * (FRAME_VIEWBOX.eyeY / FRAME_VIEWBOX.height),
        frameW,
        fh,
      );
      ctx.restore();
      const blob = await new Promise<Blob | null>((r) =>
        canvas.toBlob(r, "image/jpeg", 0.92),
      );
      if (!blob) throw new Error("export");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `essayage-${selected.slug}.jpg`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch {
      setStatus({
        tone: "error",
        text: "L’image n’a pas pu être enregistrée sur cet appareil.",
      });
    } finally {
      setBusy(false);
    }
  };

  const wa = selected
    ? whatsappHref(
        whatsapp,
        `Bonjour, j’ai essayé en ligne la monture « ${selected.name} » et j’aimerais l’essayer en boutique.\n${absoluteUrl(`/produit/${selected.slug}`)}`,
      )
    : null;

  /* ---------------------------------------------------------------- render */
  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      {/* The mirror */}
      <div className="lg:col-span-7">
        <div className="bench relative isolate flex flex-col overflow-hidden px-5 pb-10 pt-10 sm:pe-8 sm:ps-12 sm:pt-12 lg:sticky lg:top-[calc(var(--header-h)+1rem)]">
          <BenchMat id="tryon-mat" />
          {/* Source */}
          <div
            className="grid grid-cols-3 gap-2"
            role="group"
            aria-label="Source de l’image"
          >
            <SourceButton
              active={mode === "camera"}
              onClick={startCamera}
              icon={<Camera className="size-4" />}
              label="Caméra"
              disabled={busy && mode !== "camera"}
            />
            <SourceButton
              active={mode === "photo"}
              onClick={() => fileRef.current?.click()}
              icon={<ImageUp className="size-4" />}
              label="Photo"
            />
            <SourceButton
              active={mode === "mannequin"}
              onClick={useMannequin}
              icon={<UserRound className="size-4" />}
              label="Mannequin"
            />
          </div>
          <p className="mt-3 flex items-start gap-2 text-[0.8125rem] leading-snug text-on-bench-muted">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent" />
            Votre image est analysée uniquement dans votre navigateur : elle
            n’est ni envoyée, ni enregistrée.
          </p>

          {/* The print pinned to the bench */}
          <div className="mx-auto mt-7 w-[min(100%,calc((100svh-var(--header-h)-17rem)*0.8333))] min-w-[15rem]">
            <div className="relative bg-white p-2.5 shadow-[0_28px_40px_-24px_rgb(0_0_0/0.6),0_2px_6px_rgb(0_0_0/0.25)] sm:p-3">
              <span
                aria-hidden
                className="absolute start-1/2 top-0 z-10 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent-ink bg-accent"
              />
              <div
                ref={stageRef}
                className="relative w-full touch-none select-none overflow-hidden bg-sand"
                style={{ aspectRatio: `${SW} / ${SH}` }}
                onWheel={onWheel}
              >
                {mode === "mannequin" ? (
                  <div data-mannequin className="absolute inset-0">
                    <Mannequin
                      model={model}
                      priority
                      className="h-full w-full"
                    />
                  </div>
                ) : null}
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className={cn(
                    "absolute max-w-none -scale-x-100",
                    mode === "camera" ? "block" : "hidden",
                  )}
                  style={mediaBox}
                />
                {mode === "photo" && photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local object URL, never uploaded
                  <img
                    ref={imgRef}
                    src={photoUrl}
                    alt="Votre photo"
                    onLoad={onPhotoLoaded}
                    className="absolute max-w-none"
                    style={mediaBox}
                    draggable={false}
                  />
                ) : null}

                {selected ? (
                  <div
                    ref={overlayRef}
                    role="img"
                    aria-label={`Monture ${selected.name} placée sur le visage`}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                    className="absolute cursor-grab active:cursor-grabbing"
                    style={{
                      left: `${((displayX * k + ox) / SW) * 100}%`,
                      top: `${((cy * k + oy) / SH) * 100}%`,
                      width: `${((frameW * k) / SW) * 100}%`,
                      aspectRatio: `${FRAME_VIEWBOX.width} / ${FRAME_VIEWBOX.height}`,
                      transform: `translate(-50%, -${(FRAME_VIEWBOX.eyeY / FRAME_VIEWBOX.height) * 100}%) rotate(${angle}deg)`,
                      transition: ease,
                      filter: "drop-shadow(0 6px 6px rgb(0 0 0 / 0.25))",
                    }}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div
                        key={selected.id}
                        className="h-full w-full"
                        initial={{ y: -24, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.15 } }}
                        transition={{ duration: 0.55, ease: EASE }}
                      >
                        {selected.tryonImage ? (
                          // eslint-disable-next-line @next/next/no-img-element -- transparent overlay asset
                          <img
                            src={selected.tryonImage}
                            alt=""
                            crossOrigin="anonymous"
                            className="h-full w-full object-contain"
                            draggable={false}
                          />
                        ) : (
                          <FrameArt
                            spec={selected.spec}
                            id={`stage-${selected.id}`}
                            className="h-full w-full"
                          />
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                ) : null}

                {busy ? (
                  <div className="absolute start-1/2 top-[6%] inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap bg-white/95 px-3 py-1.5 text-[0.8125rem] font-medium text-ink shadow">
                    <Loader2 className="size-4 animate-spin" /> Analyse sur
                    l’appareil…
                  </div>
                ) : null}
                {mode === "camera" ? (
                  <button
                    type="button"
                    onClick={freezeCamera}
                    className="absolute bottom-[6%] start-1/2 inline-flex h-12 -translate-x-1/2 items-center gap-2 whitespace-nowrap bg-accent px-5 text-[0.9375rem] font-semibold text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)] hover:bg-[#c99a4c]"
                  >
                    <Camera className="size-4" /> Figer la photo
                  </button>
                ) : null}
              </div>
            </div>
            {mode === "mannequin" ? (
              <div className="mt-6 flex justify-center">
                <div
                  role="radiogroup"
                  aria-label="Modèle"
                  className="inline-flex border border-on-bench/30"
                >
                  {MANNEQUIN_MODELS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={model === m.id}
                      onClick={() => setModel(m.id)}
                      className={cn(
                        "h-10 px-5 text-[0.875rem] font-semibold transition-colors",
                        model === m.id
                          ? "bg-on-bench text-bench"
                          : "text-on-bench-muted hover:text-on-bench",
                      )}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="user"
            className="hidden"
            onChange={(e) => onPhoto(e.target.files?.[0])}
          />

          <AnimatePresence>
            {status ? (
              <motion.p
                key={status.text}
                role="status"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={cn(
                  "mt-5 border-s-4 bg-white px-4 py-3 text-[0.875rem] leading-snug text-ink",
                  status.tone === "error"
                    ? "border-danger"
                    : status.tone === "ok"
                      ? "border-success"
                      : "border-accent",
                )}
              >
                {status.text}
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-8 lg:col-span-5">
        {selected ? (
          <WorkshopTag hole="var(--paper)">
            <section
              aria-label="Monture essayée"
              className="py-5 pe-5 sm:py-6 sm:pe-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="display-sm truncate">{selected.name}</h2>
                  <p className="mt-1 text-sm text-stone">
                    {[selected.brand, selected.shapeLabel]
                      .filter(Boolean)
                      .join(" · ")}
                    {selected.code ? (
                      <span className="figure ms-2 whitespace-nowrap text-ink">
                        {selected.code}
                      </span>
                    ) : null}
                  </p>
                </div>
                <p className="figure shrink-0 text-base text-ink">
                  {formatPrice(selected.price, currency)}
                </p>
              </div>
              <div className="mt-5 grid gap-4">
                <Slider
                  label="Taille"
                  value={adjust.scale}
                  min={0.7}
                  max={1.5}
                  step={0.01}
                  display={`${Math.round(adjust.scale * 100)} %`}
                  onChange={(v) => setAdjust((a) => ({ ...a, scale: v }))}
                />
                <Slider
                  label="Inclinaison"
                  value={adjust.rot}
                  min={-15}
                  max={15}
                  step={0.5}
                  display={`${adjust.rot.toFixed(1)}°`}
                  onChange={(v) => setAdjust((a) => ({ ...a, rot: v }))}
                />
                <Slider
                  label="Hauteur"
                  value={-adjust.dy}
                  min={-0.5}
                  max={0.5}
                  step={0.01}
                  display={adjust.dy === 0 ? "0" : (-adjust.dy).toFixed(2)}
                  onChange={(v) => setAdjust((a) => ({ ...a, dy: -v }))}
                />
              </div>
              <p className="mt-3 text-[0.8125rem] text-stone">
                Astuce : faites glisser la monture directement sur l’image.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setAdjust(NO_ADJUST)}
                  className="inline-flex h-10 items-center gap-2 border border-ink/70 px-4 text-[0.875rem] font-semibold transition-colors hover:bg-ink hover:text-paper"
                >
                  <RotateCcw className="size-4" /> Recentrer
                </button>
                <button
                  type="button"
                  onClick={download}
                  disabled={busy}
                  className="inline-flex h-10 items-center gap-2 border border-ink/70 px-4 text-[0.875rem] font-semibold transition-colors hover:bg-ink hover:text-paper disabled:opacity-50"
                >
                  <Download className="size-4" /> Enregistrer la photo
                </button>
              </div>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {wa ? (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      track("whatsapp_click", { productId: selected.id })
                    }
                    className="inline-flex h-12 items-center justify-center gap-2 bg-accent px-5 text-[0.9375rem] font-semibold text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)] hover:bg-[#c99a4c]"
                  >
                    <WhatsAppIcon className="size-4" /> Essayer en boutique
                  </a>
                ) : (
                  <Link
                    href={`/contact?produit=${selected.slug}`}
                    className="inline-flex h-12 items-center justify-center bg-accent px-5 text-[0.9375rem] font-semibold text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)] hover:bg-[#c99a4c]"
                  >
                    Essayer en boutique
                  </Link>
                )}
                <Link
                  href={`/produit/${selected.slug}`}
                  className="inline-flex h-12 items-center justify-center bg-ink px-5 text-[0.9375rem] font-semibold text-paper hover:bg-bench"
                >
                  Voir la fiche
                </Link>
              </div>
            </section>
          </WorkshopTag>
        ) : null}

        <section aria-labelledby="face-shape-title">
          <h2 id="face-shape-title" className="display-sm">
            Votre forme de visage
          </h2>
          <p className="mt-2 text-sm text-stone">
            {detectedShape && !faceShape
              ? `Estimation à partir de votre photo : visage plutôt ${FACE_SHAPES.find((s) => s.id === detectedShape)?.label.toLowerCase()}. Vous pouvez corriger.`
              : "Choisissez la forme qui vous ressemble le plus pour voir les montures conseillées."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {FACE_SHAPES.map((s) => {
              const active = (faceShape ?? detectedShape) === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setFaceShape(active && faceShape ? null : s.id)
                  }
                  className={cn(
                    "inline-flex h-10 items-center gap-1.5 border px-4 text-[0.875rem] font-semibold transition-colors",
                    active
                      ? "border-ink bg-ink text-paper"
                      : "border-line bg-white hover:border-ink/70",
                  )}
                >
                  {active ? <Check className="size-3.5" /> : null}
                  {s.label}
                </button>
              );
            })}
          </div>
          {shapeInfo ? (
            <div className="mt-4 border-s-4 border-accent bg-white p-4 text-sm leading-relaxed text-stone">
              <p>{shapeInfo.advice}</p>
              <label className="mt-3 flex items-center gap-2 font-semibold text-ink">
                <input
                  type="checkbox"
                  checked={onlySuited}
                  onChange={(e) => setOnlySuited(e.target.checked)}
                  className="size-4 accent-[var(--accent)]"
                />
                Afficher seulement les formes conseillées
              </label>
              <p className="mt-2 text-[0.8125rem]">
                Conseil indicatif : votre opticien affinera en boutique selon
                vos mesures et votre correction.
              </p>
            </div>
          ) : null}
        </section>

        <section aria-labelledby="frames-title">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="frames-title" className="display-sm">
              Montures à essayer
            </h2>
            <span className="figure text-stone">{visibleFrames.length}</span>
          </div>
          {visibleFrames.length ? (
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {visibleFrames.map((frame) => {
                const active = frame.id === selected?.id;
                const suits = shapeInfo?.suits.includes(frame.spec.shape);
                return (
                  <li key={frame.id}>
                    <button
                      type="button"
                      onClick={() => pick(frame)}
                      aria-pressed={active}
                      className={cn(
                        "group relative flex w-full flex-col border-2 bg-white p-3 text-start transition-colors",
                        active
                          ? "border-accent"
                          : "border-transparent hover:border-line",
                      )}
                    >
                      <span className="flex aspect-[16/7] items-center justify-center bg-paper px-2">
                        {frame.tryonImage ? (
                          // eslint-disable-next-line @next/next/no-img-element -- small overlay preview
                          <img
                            src={frame.tryonImage}
                            alt=""
                            className="max-h-full w-full object-contain"
                          />
                        ) : (
                          <FrameArt
                            spec={frame.spec}
                            id={`chip-${frame.id}`}
                            className="w-full"
                          />
                        )}
                      </span>
                      <span className="mt-2.5 truncate text-[0.875rem] font-semibold">
                        {frame.name}
                      </span>
                      <span className="mt-0.5 flex items-center justify-between gap-2 text-[0.75rem] text-stone">
                        <span className="truncate">{frame.shapeLabel}</span>
                        <span className="figure text-[0.75rem] text-ink">
                          {formatPrice(frame.price, currency)}
                        </span>
                      </span>
                      {suits ? (
                        <span className="absolute end-2 top-2 bg-ink px-1.5 py-0.5 text-[0.6875rem] font-semibold text-paper">
                          Conseillée
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-4 bg-white p-4 text-sm text-stone">
              Aucune monture de cette forme pour l’instant.
            </p>
          )}
          {frames.some((f) => !f.tryonImage) ? (
            <p className="mt-4 text-[0.8125rem] leading-snug text-stone">
              Les montures sans photo détourée sont dessinées d’après leur forme
              et leur couleur : un rendu indicatif, à confirmer en boutique.
            </p>
          ) : null}
        </section>
      </div>
    </div>
  );
}

function SourceButton({
  active,
  onClick,
  icon,
  label,
  disabled,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 border px-3 text-[0.875rem] font-semibold transition-colors disabled:opacity-50 max-sm:h-14 max-sm:flex-col max-sm:gap-0.5 max-sm:text-[0.8125rem]",
        active
          ? "border-accent bg-accent text-ink"
          : "border-on-bench/30 text-on-bench hover:border-on-bench",
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  const id = React.useId();
  return (
    <div>
      <div className="flex items-baseline justify-between text-[0.875rem]">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        <span className="figure text-stone">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-[var(--accent)]"
      />
    </div>
  );
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

function smooth(
  prev: FaceGeometry,
  next: FaceGeometry,
  k: number,
): FaceGeometry {
  const mix = (a: Point, b: Point) => ({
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

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Rasterises an inline SVG (resolving the CSS colour variables it uses). */
async function svgToImage(svg: SVGSVGElement, width: number, height: number) {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  const styles = getComputedStyle(document.documentElement);
  const markup = new XMLSerializer()
    .serializeToString(clone)
    .replace(
      /var\(--([a-z-]+)\)/g,
      (_, name: string) =>
        styles.getPropertyValue(`--${name}`).trim() || "#000",
    );
  return loadImage(
    URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" })),
  );
}
