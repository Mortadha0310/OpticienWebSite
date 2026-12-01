"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { isOptimizableImage } from "@/lib/image-hosts";

type SmartImageProps = Omit<ImageProps, "src"> & {
  src: string | null | undefined;
  fallbackClassName?: string;
};

/**
 * next/image with graceful fallbacks: unknown hosts are served unoptimised and
 * missing / broken images render an elegant neutral placeholder.
 */
export function SmartImage({ src, alt, className, fallbackClassName, ...props }: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <ImagePlaceholder className={cn(className, fallbackClassName)} label={alt} fill={!!props.fill} />;
  }
  return (
    <Image
      src={src}
      alt={alt}
      className={className}
      unoptimized={!isOptimizableImage(src)}
      onError={() => setFailed(true)}
      {...props}
    />
  );
}

export function ImagePlaceholder({ className, label, fill = true }: { className?: string; label?: string; fill?: boolean }) {
  return (
    <div
      role="img"
      aria-label={label || "Image à venir"}
      className={cn(
        "flex items-center justify-center bg-sand text-stone/50",
        fill && "absolute inset-0 h-full w-full",
        className,
      )}
    >
      <svg viewBox="0 0 120 48" className="w-[28%] max-w-40" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
        <circle cx="30" cy="26" r="16" />
        <circle cx="90" cy="26" r="16" />
        <path d="M46 24c4-5 24-5 28 0" />
        <path d="M14 22 4 14M106 22l10-8" />
      </svg>
    </div>
  );
}
