"use client";

import { HeroTryOn, type HeroTryOnCopy } from "@/features/home/hero-tryon";
import type { TryOnFrame } from "@/features/tryon/frame-spec";

const COPY_EN: HeroTryOnCopy = {
  noCamera:
    "The camera isn’t available here. Keep trying the frames on the model.",
  allow: "Allow the camera: the image stays on your device.",
  placeFace: "Face the screen, then slide through the frames.",
  denied:
    "Camera blocked. Allow it in your browser, or keep trying on the model.",
  failed: "The camera couldn’t start. Keep trying the frames on the model.",
  cameraLabel: "Your camera",
  onFace: (name) => `${name} frame on the face`,
  stop: "Stop",
  viewFrame: "View frame",
  slideHint: "Slide to change frames",
  railLabel: "Frames to try",
  prev: "Previous frame",
  next: "Next frame",
  fullTryOn: "Full try-on",
  backToModel: "Back to the model",
  opening: "Opening the camera…",
  tryCamera: "Try with my camera",
  privacy: "Analysed on your device, nothing is uploaded.",
};

export function HeroTryOnEn({ frames }: { frames: TryOnFrame[] }) {
  return (
    <HeroTryOn
      frames={frames}
      currency="EUR"
      priceLocale="en-IE"
      copy={COPY_EN}
      links={false}
    />
  );
}
