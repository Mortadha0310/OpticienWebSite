"use client";

import * as React from "react";
import Link from "next/link";
import { Dialog as DialogPrimitive } from "radix-ui";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Search, X } from "lucide-react";
import { t } from "@/i18n";
import { cn } from "@/lib/utils";
import { EASE } from "./motion";
import { WhatsAppIcon } from "@/components/icons/social";
import type { HeaderData } from "./nav-types";

export function MobileMenu({
  open,
  onOpenChange,
  data,
  onSearch,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data: HeaderData;
  onSearch: () => void;
}) {
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const close = () => onOpenChange(false);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Content forceMount asChild aria-describedby={undefined}>
              <motion.div
                className="bench fixed inset-0 z-50 flex flex-col lg:hidden"
                initial={{ clipPath: "inset(0 0 100% 0)" }}
                animate={{ clipPath: "inset(0 0 0% 0)" }}
                exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.45, ease: EASE } }}
                transition={{ duration: 0.75, ease: EASE }}
              >
                <DialogPrimitive.Title className="sr-only">{t.nav.menu}</DialogPrimitive.Title>
                <div className="container-x flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-[var(--bench-line)]">
                  <span className="flex items-center gap-2.5 text-[1.25rem] font-[680] tracking-[-0.03em] [font-variation-settings:'wdth'_78]"><span aria-hidden className="eyelet" />{data.storeName}</span>
                  <DialogPrimitive.Close className="-me-2 grid size-10 place-items-center" aria-label={t.nav.close}>
                    <X className="size-5" strokeWidth={1.75} />
                  </DialogPrimitive.Close>
                </div>

                <nav aria-label="Navigation mobile" className="container-x flex-1 overflow-y-auto py-6">
                  <ul>
                    {data.items.map((item, i) => {
                      const isExpanded = expanded === item.label;
                      return (
                        <motion.li
                          key={item.label}
                          initial={{ opacity: 0, y: 24 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.15 + i * 0.05, duration: 0.8, ease: EASE }}
                          className="border-b border-[var(--bench-line)]"
                        >
                          <div className="flex items-center justify-between">
                            <Link href={item.href} onClick={close} className="display-md flex-1 py-4">
                              {item.label}
                            </Link>
                            {item.groups?.length ? (
                              <button
                                type="button"
                                className="grid size-11 place-items-center"
                                aria-expanded={isExpanded}
                                aria-label={`Sous-menu ${item.label}`}
                                onClick={() => setExpanded(isExpanded ? null : item.label)}
                              >
                                <Plus
                                  className={cn("size-5 transition-transform duration-500", isExpanded && "rotate-45")}
                                  strokeWidth={1.75}
                                />
                              </button>
                            ) : null}
                          </div>
                          <AnimatePresence initial={false}>
                            {isExpanded ? (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.5, ease: EASE }}
                                className="overflow-hidden"
                              >
                                <div className="grid grid-cols-2 gap-6 pb-6 pt-1">
                                  {item.groups?.map((group) => (
                                    <div key={group.title}>
                                      <p className="label-xs text-on-bench-muted">{group.title.trim() || "\u00a0"}</p>
                                      <ul className="mt-3 space-y-2.5">
                                        {group.links.map((link) => (
                                          <li key={link.href + link.label}>
                                            <Link href={link.href} onClick={close} className="text-[0.9375rem]">
                                              {link.label}
                                            </Link>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  ))}
                                </div>
                              </motion.div>
                            ) : null}
                          </AnimatePresence>
                        </motion.li>
                      );
                    })}
                  </ul>
                </nav>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  className="container-x grid shrink-0 grid-cols-2 gap-3 border-t border-[var(--bench-line)] py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
                >
                  <button
                    type="button"
                    onClick={onSearch}
                    className="flex h-12 items-center justify-center gap-2 border border-on-bench/40 text-[0.9375rem] font-semibold"
                  >
                    <Search className="size-4" strokeWidth={1.5} /> {t.nav.search}
                  </button>
                  {data.whatsappHref ? (
                    <a
                      href={data.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-12 items-center justify-center gap-2 bg-accent text-[0.9375rem] font-semibold text-ink"
                    >
                      <WhatsAppIcon className="size-4" /> WhatsApp
                    </a>
                  ) : (
                    <Link
                      href={data.contactHref}
                      onClick={close}
                      className="flex h-12 items-center justify-center bg-accent text-[0.9375rem] font-semibold text-ink"
                    >
                      {t.nav.contact}
                    </Link>
                  )}
                </motion.div>
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
