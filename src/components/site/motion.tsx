"use client";

import * as React from "react";
import { motion, MotionConfig, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

export const EASE = [0.16, 1, 0.3, 1] as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ ease: EASE, duration: 0.9 }}>
      {children}
    </MotionConfig>
  );
}

type RevealProps = HTMLMotionProps<"div"> & { delay?: number; y?: number; once?: boolean; as?: "div" | "li" };

/** Fades and lifts content when it scrolls into view. */
export function Reveal({ children, delay = 0, y = 28, once = true, className, as = "div", ...props }: RevealProps) {
  const Comp = (as === "li" ? motion.li : motion.div) as typeof motion.div;
  return (
    <Comp
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1, ease: EASE, delay }}
      className={className}
      {...props}
    >
      {children}
    </Comp>
  );
}

/** Uncovers an image with a vertical clip-path wipe and a subtle scale. */
export function ImageReveal({
  children,
  className,
  delay = 0,
  from = "bottom",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  from?: "bottom" | "top" | "left";
}) {
  const reduce = useReducedMotion();
  const hidden =
    from === "top" ? "inset(0 0 100% 0)" : from === "left" ? "inset(0 100% 0 0)" : "inset(100% 0 0 0)";
  return (
    <motion.div
      className={cn("relative overflow-hidden", className)}
      initial={reduce ? false : { clipPath: hidden }}
      whileInView={{ clipPath: "inset(0 0 0 0)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.4, ease: EASE, delay }}
    >
      <motion.div
        className="absolute inset-0"
        initial={reduce ? false : { scale: 1.12 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.8, ease: EASE, delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Splits a multi-line title and reveals each line from below a mask. */
export function LineReveal({
  text,
  className,
  lineClassName,
  delay = 0,
  as: Tag = "h2",
  animateOnMount = false,
  italicLines = [],
}: {
  text: string;
  className?: string;
  lineClassName?: string;
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p";
  animateOnMount?: boolean;
  italicLines?: number[];
}) {
  const lines = text.split("\n").filter(Boolean);
  // The visibility trigger sits on the (unclipped) heading itself: the masked
  // lines are translated outside their overflow-hidden wrapper, so observing
  // them directly would never report an intersection.
  const MotionTag = MOTION_TAGS[Tag];
  const trigger = animateOnMount
    ? { animate: "visible" }
    : { whileInView: "visible", viewport: { once: true, margin: "0px 0px -8% 0px" } };
  return (
    <MotionTag className={className} initial="hidden" {...trigger}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className={cn("block", italicLines.includes(i) && "italic", lineClassName)}
            variants={{
              hidden: { y: "110%" },
              visible: { y: "0%", transition: { duration: 1.2, ease: EASE, delay: delay + i * 0.12 } },
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  );
}

const MOTION_TAGS = { h1: motion.h1, h2: motion.h2, h3: motion.h3, p: motion.p } as const;
