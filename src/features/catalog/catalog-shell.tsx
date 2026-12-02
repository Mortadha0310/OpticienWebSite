"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Slider as SliderPrimitive, Dialog as DialogPrimitive } from "radix-ui";
import { Loader2, Minus, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { Checkbox } from "@/components/ui/form-controls";
import { SheetContent } from "@/components/ui/dialog";
import { EASE } from "@/components/site/motion";
import { cn, formatPrice } from "@/lib/utils";
import { t } from "@/i18n";
import type { CatalogFacets, CatalogFilters, CatalogSort, Gender, StockStatus } from "@/types/models";
import { countActiveFilters, serializeCatalogFilters } from "./params";
import { colorSwatch } from "./colors";

interface Option {
  value: string;
  label: string;
}

interface ShellProps {
  basePath: string;
  filters: CatalogFilters;
  fixed: (keyof CatalogFilters)[];
  facets: CatalogFacets;
  categories: Option[];
  brands: Option[];
  total: number;
  currency: string;
  children: React.ReactNode;
}

const PendingContext = React.createContext(false);
export const useCatalogPending = () => React.useContext(PendingContext);

export function CatalogShell({ basePath, filters, fixed, facets, categories, brands, total, currency, children }: ShellProps) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const activeCount = countActiveFilters(filters, fixed);

  const apply = React.useCallback(
    (patch: Partial<CatalogFilters>) => {
      const next = { ...filters, ...patch, page: 1 };
      const qs = serializeCatalogFilters(next, fixed);
      startTransition(() => {
        router.push(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
      });
    },
    [filters, fixed, basePath, router],
  );

  const clearAll = () => {
    const cleared: Partial<CatalogFilters> = {
      q: "",
      categories: [],
      brands: [],
      shapes: [],
      colors: [],
      genders: [],
      availability: [],
      isNew: false,
      minPrice: null,
      maxPrice: null,
    };
    for (const key of fixed) delete cleared[key];
    apply(cleared);
  };

  const panel = (
    <FilterPanel
      filters={filters}
      fixed={fixed}
      facets={facets}
      categories={categories}
      brands={brands}
      currency={currency}
      apply={apply}
    />
  );

  return (
    <PendingContext.Provider value={pending}>
      <div className="sticky top-0 z-30 border-y border-line bg-paper/95 backdrop-blur-md transition-[top] duration-700 [header:not(.-translate-y-full)~main_&]:top-[var(--header-h)]">
        <div className="container-x flex h-14 items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center gap-2 text-[0.9375rem] font-semibold lg:hidden"
          >
            <SlidersHorizontal className="size-4" strokeWidth={1.5} />
            {t.catalog.filters}
            {activeCount ? <span className="grid size-5 place-items-center rounded-full bg-accent text-[0.625rem] text-white">{activeCount}</span> : null}
          </button>
          <p className="hidden text-sm text-stone lg:block">
            {pending ? <Loader2 className="inline size-4 animate-spin" /> : t.catalog.results(total)}
          </p>
          <SearchField key={filters.q} initial={filters.q} onSubmit={(q) => apply({ q })} />
          <SortSelect value={filters.sort} onChange={(sort) => apply({ sort })} />
        </div>
      </div>

      <div className="container-x grid gap-10 pb-24 pt-8 lg:grid-cols-12 lg:pt-12">
        <aside className="hidden lg:col-span-3 lg:block xl:col-span-3" aria-label={t.catalog.filters}>
          <div className="sticky top-[calc(var(--header-h)+5rem)] max-h-[calc(100dvh-var(--header-h)-6rem)] overflow-y-auto pe-4 scrollbar-none">
            <div className="flex items-center justify-between pb-4">
              <p className="display-sm">{t.catalog.filters}</p>
              {activeCount ? (
                <button type="button" onClick={clearAll} className="link-underline text-xs text-stone">
                  {t.catalog.clear}
                </button>
              ) : null}
            </div>
            {panel}
          </div>
        </aside>

        <div className="lg:col-span-9">
          <ActiveChips filters={filters} fixed={fixed} categories={categories} brands={brands} currency={currency} apply={apply} clearAll={clearAll} />
          <p className="mb-6 text-sm text-stone lg:hidden">{t.catalog.results(total)}</p>
          <div className={cn("transition-opacity duration-300", pending && "pointer-events-none opacity-40")} aria-busy={pending}>
            {children}
          </div>
        </div>
      </div>

      <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent title={t.catalog.filters} side="bottom" className="h-[88dvh]">
          <div className="flex-1 overflow-y-auto px-6 pb-6">{panel}</div>
          <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button type="button" onClick={clearAll} className="h-12 rounded-full border border-ink text-[0.9375rem] font-semibold">
              {t.catalog.clear}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent text-[0.9375rem] font-semibold text-white"
            >
              {pending ? <Loader2 className="size-4 animate-spin" /> : null}
              {t.catalog.showResults} ({total})
            </button>
          </div>
        </SheetContent>
      </DialogPrimitive.Root>
    </PendingContext.Provider>
  );
}

function SearchField({ initial, onSubmit }: { initial: string; onSubmit: (q: string) => void }) {
  const [value, setValue] = React.useState(initial);
  return (
    <form
      role="search"
      className="ms-auto flex h-10 min-w-0 max-w-xs flex-1 items-center gap-2 rounded-full border border-line bg-white px-4 focus-within:border-accent"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(value.trim());
      }}
    >
      <Search className="size-4 shrink-0 text-stone" strokeWidth={1.5} />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={t.catalog.searchPlaceholder}
        aria-label={t.nav.search}
        maxLength={80}
        className="h-9 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-stone/70"
      />
    </form>
  );
}

function SortSelect({ value, onChange }: { value: CatalogSort; onChange: (v: CatalogSort) => void }) {
  return (
    <label className="relative flex shrink-0 items-center gap-2 text-sm">
      <span className="hidden text-stone sm:inline">{t.catalog.sort}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as CatalogSort)}
        className="h-9 appearance-none bg-transparent pe-6 font-medium outline-none"
        aria-label={t.catalog.sort}
      >
        {(Object.keys(t.catalog.sortOptions) as CatalogSort[]).map((key) => (
          <option key={key} value={key}>
            {t.catalog.sortOptions[key]}
          </option>
        ))}
      </select>
      <svg aria-hidden viewBox="0 0 12 12" className="pointer-events-none absolute end-0 size-3">
        <path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </label>
  );
}

function toggle<T extends string>(list: T[], value: T) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function FilterPanel({
  filters,
  fixed,
  facets,
  categories,
  brands,
  currency,
  apply,
}: {
  filters: CatalogFilters;
  fixed: (keyof CatalogFilters)[];
  facets: CatalogFacets;
  categories: Option[];
  brands: Option[];
  currency: string;
  apply: (patch: Partial<CatalogFilters>) => void;
}) {
  const genders: Option[] = (["femme", "homme", "enfant", "unisexe"] as Gender[]).map((g) => ({ value: g, label: t.gender[g] }));
  const stock: Option[] = (["in_stock", "low_stock", "on_order", "out_of_stock"] as StockStatus[]).map((s) => ({
    value: s,
    label: t.stock[s],
  }));

  return (
    <div className="divide-y divide-line border-t border-line">
      <FilterSection title={t.catalog.newOnly} defaultOpen>
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <Checkbox checked={filters.isNew} onCheckedChange={(v) => apply({ isNew: v === true })} />
          {t.nav.newArrivals}
        </label>
      </FilterSection>
      {!fixed.includes("categories") && categories.length > 0 ? (
        <CheckList title={t.catalog.category} options={categories} selected={filters.categories} onToggle={(v) => apply({ categories: toggle(filters.categories, v) })} />
      ) : null}
      {!fixed.includes("brands") && brands.length > 0 ? (
        <CheckList title={t.catalog.brand} options={brands} selected={filters.brands} onToggle={(v) => apply({ brands: toggle(filters.brands, v) })} />
      ) : null}
      {facets.max_price > facets.min_price ? (
        <FilterSection title={t.catalog.price} defaultOpen>
          <PriceRange
            key={`${filters.minPrice}-${filters.maxPrice}`}
            min={facets.min_price}
            max={facets.max_price}
            value={[filters.minPrice ?? facets.min_price, filters.maxPrice ?? facets.max_price]}
            currency={currency}
            onCommit={([lo, hi]) =>
              apply({ minPrice: lo <= facets.min_price ? null : lo, maxPrice: hi >= facets.max_price ? null : hi })
            }
          />
        </FilterSection>
      ) : null}
      {facets.shapes.length > 0 ? (
        <CheckList
          title={t.catalog.shape}
          options={facets.shapes.map((s) => ({ value: s, label: s }))}
          selected={filters.shapes}
          onToggle={(v) => apply({ shapes: toggle(filters.shapes, v) })}
        />
      ) : null}
      {facets.colors.length > 0 ? (
        <FilterSection title={t.catalog.color} defaultOpen>
          <ul className="flex flex-wrap gap-2">
            {facets.colors.map((color) => {
              const active = filters.colors.includes(color);
              const swatch = colorSwatch(color);
              return (
                <li key={color}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => apply({ colors: toggle(filters.colors, color) })}
                    className={cn(
                      "inline-flex items-center gap-2 border px-3 py-1.5 text-[0.8125rem] transition-colors",
                      active ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink/40",
                    )}
                  >
                    <span
                      className="size-3 rounded-full border border-black/10"
                      style={{ background: swatch ?? "conic-gradient(#ddd, #999, #ddd)" }}
                      aria-hidden
                    />
                    {color}
                  </button>
                </li>
              );
            })}
          </ul>
        </FilterSection>
      ) : null}
      {!fixed.includes("genders") ? (
        <CheckList title={t.catalog.gender} options={genders} selected={filters.genders} onToggle={(v) => apply({ genders: toggle(filters.genders, v as Gender) })} />
      ) : null}
      <CheckList
        title={t.catalog.availability}
        options={stock}
        selected={filters.availability}
        onToggle={(v) => apply({ availability: toggle(filters.availability, v as StockStatus) })}
      />
    </div>
  );
}

function FilterSection({ title, defaultOpen = false, children }: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(defaultOpen);
  const id = React.useId();
  return (
    <div className="py-5">
      <button type="button" className="flex w-full items-center justify-between text-start" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="text-[0.9375rem] font-semibold">{title}</span>
        {open ? <Minus className="size-3.5" strokeWidth={1.5} /> : <Plus className="size-3.5" strokeWidth={1.5} />}
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="pt-4">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function CheckList({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: Option[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  const [showAll, setShowAll] = React.useState(false);
  const visible = showAll ? options : options.slice(0, 7);
  return (
    <FilterSection title={title} defaultOpen={selected.length > 0 || options.length <= 6}>
      <ul className="space-y-2.5">
        {visible.map((o) => (
          <li key={o.value}>
            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <Checkbox checked={selected.includes(o.value)} onCheckedChange={() => onToggle(o.value)} />
              {o.label}
            </label>
          </li>
        ))}
      </ul>
      {options.length > 7 ? (
        <button type="button" onClick={() => setShowAll(!showAll)} className="link-underline mt-3 text-xs text-stone">
          {showAll ? "Voir moins" : `Voir tout (${options.length})`}
        </button>
      ) : null}
    </FilterSection>
  );
}

function PriceRange({
  min,
  max,
  value,
  currency,
  onCommit,
}: {
  min: number;
  max: number;
  value: [number, number];
  currency: string;
  onCommit: (v: [number, number]) => void;
}) {
  const [range, setRange] = React.useState<[number, number]>(value);
  return (
    <div className="px-1">
      <SliderPrimitive.Root
        className="relative flex h-6 w-full touch-none select-none items-center"
        min={min}
        max={max}
        step={1}
        minStepsBetweenThumbs={1}
        value={range}
        onValueChange={(v) => setRange([v[0]!, v[1]!])}
        onValueCommit={(v) => onCommit([v[0]!, v[1]!])}
        aria-label={t.catalog.price}
      >
        <SliderPrimitive.Track className="relative h-px grow bg-line">
          <SliderPrimitive.Range className="absolute h-full bg-accent" />
        </SliderPrimitive.Track>
        {[0, 1].map((i) => (
          <SliderPrimitive.Thumb
            key={i}
            aria-label={i === 0 ? "Prix minimum" : "Prix maximum"}
            className="block size-4 rounded-full border border-ink bg-paper shadow-sm transition-transform hover:scale-110 focus-visible:outline-1 focus-visible:outline-offset-2"
          />
        ))}
      </SliderPrimitive.Root>
      <div className="mt-3 flex justify-between text-sm tabular-nums text-stone">
        <span>{formatPrice(range[0], currency)}</span>
        <span>{formatPrice(range[1], currency)}</span>
      </div>
    </div>
  );
}

function ActiveChips({
  filters,
  fixed,
  categories,
  brands,
  currency,
  apply,
  clearAll,
}: {
  filters: CatalogFilters;
  fixed: (keyof CatalogFilters)[];
  categories: Option[];
  brands: Option[];
  currency: string;
  apply: (patch: Partial<CatalogFilters>) => void;
  clearAll: () => void;
}) {
  const chips: { key: string; label: string; remove: () => void }[] = [];
  const label = (opts: Option[], v: string) => opts.find((o) => o.value === v)?.label ?? v;
  if (filters.q && !fixed.includes("q")) chips.push({ key: "q", label: `« ${filters.q} »`, remove: () => apply({ q: "" }) });
  if (!fixed.includes("categories"))
    filters.categories.forEach((c) => chips.push({ key: `c-${c}`, label: label(categories, c), remove: () => apply({ categories: filters.categories.filter((x) => x !== c) }) }));
  if (!fixed.includes("brands"))
    filters.brands.forEach((b) => chips.push({ key: `b-${b}`, label: label(brands, b), remove: () => apply({ brands: filters.brands.filter((x) => x !== b) }) }));
  filters.shapes.forEach((s) => chips.push({ key: `s-${s}`, label: s, remove: () => apply({ shapes: filters.shapes.filter((x) => x !== s) }) }));
  filters.colors.forEach((s) => chips.push({ key: `co-${s}`, label: s, remove: () => apply({ colors: filters.colors.filter((x) => x !== s) }) }));
  if (!fixed.includes("genders"))
    filters.genders.forEach((g) => chips.push({ key: `g-${g}`, label: t.gender[g], remove: () => apply({ genders: filters.genders.filter((x) => x !== g) }) }));
  filters.availability.forEach((a) => chips.push({ key: `a-${a}`, label: t.stock[a], remove: () => apply({ availability: filters.availability.filter((x) => x !== a) }) }));
  if (filters.isNew) chips.push({ key: "new", label: t.nav.newArrivals, remove: () => apply({ isNew: false }) });
  if (filters.minPrice != null || filters.maxPrice != null)
    chips.push({
      key: "price",
      label: `${filters.minPrice != null ? formatPrice(filters.minPrice, currency) : "…"} – ${filters.maxPrice != null ? formatPrice(filters.maxPrice, currency) : "…"}`,
      remove: () => apply({ minPrice: null, maxPrice: null }),
    });

  if (!chips.length) return null;
  return (
    <div className="mb-8 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.remove}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-[0.8125rem] text-white transition-colors hover:bg-[#262c34]"
          aria-label={`Retirer le filtre ${chip.label}`}
        >
          {chip.label}
          <X className="size-3" />
        </button>
      ))}
      <button type="button" onClick={clearAll} className="link-underline ms-2 text-[0.8125rem] text-stone">
        {t.catalog.clear}
      </button>
    </div>
  );
}
