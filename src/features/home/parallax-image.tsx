"use client";

import * as React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { SmartImage } from "@/components/ui/smart-image";

/** Full-bleed background image moving slower than the page. */
export function ParallaxImage({ src, alt }: { src: string | null | undefined; alt: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  return (
    <div ref={ref} className="absolute inset-0 -z-20 overflow-hidden">
      <motion.div className="absolute -inset-y-[14%] inset-x-0" style={{ y }}>
        <SmartImage src={src} alt={alt} fill sizes="100vw" className="object-cover" fallbackClassName="bg-ink text-white/10" />
      </motion.div>
    </div>
  );
}
