"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { EASE } from "@/components/site/motion";
import { cn } from "@/lib/utils";

export function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = React.useState<number | null>(null);
  return (
    <ul className="mt-6 border-t border-line">
      {items.map((item, i) => {
        const isOpen = open === i;
        const id = `faq-${item.q.length}-${i}`;
        return (
          <li key={item.q} className="border-b border-line">
            <h3>
              <button
                type="button"
                className="flex w-full items-start justify-between gap-6 py-6 text-start"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span className="font-display text-[1.5rem] leading-tight md:text-[1.75rem]">{item.q}</span>
                <Plus className={cn("mt-2 size-5 shrink-0 transition-transform duration-500", isOpen && "rotate-45")} strokeWidth={1.2} />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  id={id}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="overflow-hidden"
                >
                  <p className="max-w-2xl pb-8 leading-relaxed text-stone">{item.a}</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
