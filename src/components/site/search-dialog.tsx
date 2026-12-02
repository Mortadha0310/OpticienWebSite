"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Loader2, Search, X } from "lucide-react";
import { t } from "@/i18n";
import { formatPrice } from "@/lib/utils";
import { SmartImage } from "@/components/ui/smart-image";
import { EASE } from "./motion";
import type { NavLinkItem } from "./nav-types";

interface SearchHit {
  slug: string;
  name: string;
  brand: string | null;
  price: number;
  image: string | null;
  currency: string;
}

export function SearchDialog({
  open,
  onOpenChange,
  suggestions,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  suggestions: NavLinkItem[];
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [hits, setHits] = React.useState<SearchHit[]>([]);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const active = query.trim().length >= 2;
  const shownHits = active ? hits : [];

  React.useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: controller.signal });
        if (res.ok) {
          const json = (await res.json()) as { hits: SearchHit[]; total: number };
          setHits(json.hits);
          setTotal(json.total);
        }
      } catch {
        /* aborted or offline */
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    onOpenChange(false);
    router.push(q ? `/boutique?q=${encodeURIComponent(q)}` : "/boutique");
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay forceMount asChild>
              <motion.div
                className="fixed inset-0 z-50 bg-ink/30 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content forceMount asChild aria-describedby={undefined}>
              <motion.div
                className="fixed inset-x-0 top-0 z-50 max-h-dvh overflow-y-auto bg-paper text-ink"
                initial={{ y: "-100%" }}
                animate={{ y: 0 }}
                exit={{ y: "-100%", transition: { duration: 0.35, ease: EASE } }}
                transition={{ duration: 0.7, ease: EASE }}
              >
                <DialogPrimitive.Title className="sr-only">{t.nav.search}</DialogPrimitive.Title>
                <div className="container-x py-6 md:py-10">
                  <div className="flex items-center justify-between">
                    <p className="display-sm">{t.nav.search}</p>
                    <DialogPrimitive.Close className="-me-2 grid size-10 place-items-center" aria-label={t.nav.close}>
                      <X className="size-5" strokeWidth={1.75} />
                    </DialogPrimitive.Close>
                  </div>
                  <form onSubmit={submit} role="search" className="mt-6 flex items-center gap-4 border-b border-ink pb-4">
                    <Search className="size-6 shrink-0 text-stone" strokeWidth={1.75} />
                    <input
                      autoFocus
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t.catalog.searchPlaceholder}
                      aria-label={t.nav.search}
                      maxLength={80}
                      className="display-md w-full bg-transparent outline-none placeholder:text-stone/50"
                    />
                    {loading ? <Loader2 className="size-5 shrink-0 animate-spin text-stone" /> : null}
                    <button type="submit" className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-white" aria-label="Lancer la recherche">
                      <ArrowRight className="size-4" />
                    </button>
                  </form>

                  <div className="mt-8 min-h-24">
                    {shownHits.length > 0 ? (
                      <>
                        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-6">
                          {shownHits.map((hit, i) => (
                            <motion.li
                              key={hit.slug}
                              initial={{ opacity: 0, y: 12 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.04, duration: 0.6, ease: EASE }}
                            >
                              <Link href={`/produit/${hit.slug}`} onClick={() => onOpenChange(false)} className="group block">
                                <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-sand">
                                  <SmartImage
                                    src={hit.image}
                                    alt={hit.name}
                                    fill
                                    sizes="(min-width:1024px) 15vw, 45vw"
                                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                                  />
                                </div>
                                <p className="mt-3 text-[0.9375rem] font-semibold leading-tight">{hit.name}</p>
                                {hit.brand ? <p className="mt-0.5 text-sm text-stone">{hit.brand}</p> : null}
                                <p className="figure mt-1.5">{formatPrice(hit.price, hit.currency)}</p>
                              </Link>
                            </motion.li>
                          ))}
                        </ul>
                        <button
                          type="button"
                          onClick={submit}
                          className="mt-8 text-[0.9375rem] font-semibold text-accent-ink hover:underline"
                        >
                          Voir les {total} résultats
                        </button>
                      </>
                    ) : active && !loading ? (
                      <p className="text-stone">{t.catalog.empty}</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {suggestions.map((s) => (
                          <Link
                            key={s.href}
                            href={s.href}
                            onClick={() => onOpenChange(false)}
                            className="rounded-full border border-line bg-white px-4 py-2 text-sm transition-colors hover:border-ink/40"
                          >
                            {s.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
