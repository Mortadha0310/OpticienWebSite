"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Menu, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { t } from "@/i18n";
import { Logo } from "./logo";
import { EASE } from "./motion";
import { MobileMenu } from "./mobile-menu";
import { SearchDialog } from "./search-dialog";
import { SmartImage } from "@/components/ui/smart-image";
import { WhatsAppIcon } from "@/components/icons/social";
import type { HeaderData, NavItem } from "./nav-types";

export function Header({ data }: { data: HeaderData }) {
  const [atTop, setAtTop] = React.useState(true);
  const [hidden, setHidden] = React.useState(false);
  const [openMenu, setOpenMenu] = React.useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setAtTop(y < 24);
      // Hide when scrolling down, reveal when scrolling up.
      if (y > 480 && y > lastY + 4) setHidden(true);
      else if (y < lastY - 4 || y < 480) setHidden(false);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const open = (label: string | null) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(label);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 140);
  };

  const active = data.items.find((i) => i.label === openMenu && i.groups?.length);

  return (
    <>
      <header
        className={cn(
          "site-header fixed inset-x-0 top-0 z-40 transition-transform duration-700 ease-[var(--ease-out-expo)]",
          hidden && !openMenu && !mobileOpen && "-translate-y-full",
        )}
        data-top={atTop}
        data-open={!!active}
        onMouseLeave={scheduleClose}
      >
        <div
          className="relative text-[var(--hdr-fg)] backdrop-blur-md transition-[background-color,color] duration-500"
          style={{ backgroundColor: "var(--hdr-bg)" }}
        >
          {data.demoNotice ? (
            <p className="flex h-7 items-center justify-center bg-accent px-4 text-center text-[0.75rem] font-semibold leading-none text-ink">
              <span className="sm:hidden">Catalogue de démonstration (contenus fictifs)</span>
              <span className="hidden sm:inline">Catalogue de démonstration : produits, marques et photos fictifs, à remplacer.</span>
            </p>
          ) : null}
          <div className="container-x flex h-[72px] items-center gap-6">
            <button
              type="button"
              className="-ms-2 grid size-10 place-items-center lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label={t.nav.menu}
              aria-expanded={mobileOpen}
            >
              <Menu className="size-5" strokeWidth={1.6} />
            </button>

            <Logo
              name={data.storeName}
              logoUrl={data.logoUrl}
              className="max-lg:absolute max-lg:start-1/2 max-lg:-translate-x-1/2 rtl:max-lg:translate-x-1/2"
            />

            <nav aria-label="Navigation principale" className="ms-auto hidden h-full lg:block">
              <ul className="flex h-full items-center gap-6 xl:gap-8">
                {data.items
                  .filter((item) => item.href !== data.contactHref)
                  .map((item) => (
                  <DesktopItem
                    key={item.label}
                    item={item}
                    isOpen={openMenu === item.label}
                    onOpen={() => open(item.groups?.length ? item.label : null)}
                    onToggle={() => setOpenMenu((cur) => (cur === item.label ? null : item.label))}
                  />
                ))}
              </ul>
            </nav>

            <div className="ms-auto flex items-center gap-1 lg:ms-4">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="grid size-10 place-items-center text-on-bench-muted transition-colors hover:text-on-bench"
                aria-label={t.nav.search}
              >
                <Search className="size-[18px]" strokeWidth={1.75} />
              </button>
              {data.whatsappHref ? (
                <a
                  href={data.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden size-10 place-items-center text-on-bench-muted transition-colors hover:text-on-bench sm:grid"
                  aria-label="WhatsApp"
                >
                  <WhatsAppIcon className="size-[19px]" />
                </a>
              ) : null}
              <Link
                href={data.contactHref}
                className="ms-2 hidden h-10 items-center gap-2 bg-accent px-4 text-[0.875rem] font-semibold text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)] transition-colors hover:bg-[#c99a4c] md:inline-flex"
              >
                Réserver un essai
                <ArrowUpRight className="size-4" strokeWidth={2} />
              </Link>
            </div>
          </div>
          <div aria-hidden className="ruler absolute inset-x-0 bottom-0 text-on-bench-muted" />
        </div>

        <AnimatePresence>
          {active ? (
            <motion.div
              key={active.label}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.18 } }}
              transition={{ duration: 0.45, ease: EASE }}
              className="absolute inset-x-0 top-full hidden border-b border-line bg-paper text-ink shadow-[0_24px_48px_-32px_rgb(0_0_0/0.35)] lg:block"
              onMouseEnter={() => open(active.label)}
            >
              <MegaPanel item={active} onNavigate={() => setOpenMenu(null)} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <MobileMenu
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        data={data}
        onSearch={() => {
          setMobileOpen(false);
          setSearchOpen(true);
        }}
      />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} suggestions={data.searchSuggestions} />
    </>
  );
}

function DesktopItem({
  item,
  isOpen,
  onOpen,
  onToggle,
}: {
  item: NavItem;
  isOpen: boolean;
  onOpen: () => void;
  onToggle: () => void;
}) {
  const hasMenu = !!item.groups?.length;
  return (
    <li className="relative flex h-full items-center" onMouseEnter={onOpen}>
      <Link
        href={item.href}
        className={cn("link-underline text-[0.9375rem] font-medium", isOpen && "[background-size:100%_1px]")}
        onFocus={onOpen}
      >
        {item.label}
      </Link>
      {hasMenu ? (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-label={`Ouvrir le menu ${item.label}`}
          className="sr-only focus:not-sr-only focus:ms-1"
        >
          <ChevronDown className="size-4" strokeWidth={2} />
        </button>
      ) : null}
    </li>
  );
}

function MegaPanel({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  return (
    <div className="container-x grid grid-cols-12 gap-10 py-12">
      <div className="col-span-3">
        <p className="display-md">{item.label}</p>
        <Link
          href={item.href}
          onClick={onNavigate}
          className="mt-5 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold underline decoration-accent decoration-2 underline-offset-[0.3em] hover:decoration-ink"
        >
          {t.common.seeAll}
          <ArrowUpRight className="size-4" strokeWidth={2} />
        </Link>
      </div>
      <div className={cn("grid gap-10", item.feature ? "col-span-5 grid-cols-2" : "col-span-9 grid-cols-3")}>
        {item.groups?.map((group) => (
          <div key={group.title}>
            <p className="label-xs text-stone">{group.title.trim() || "\u00a0"}</p>
            <ul className="mt-5 space-y-3">
              {group.links.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} onClick={onNavigate} className="link-underline text-[0.9375rem]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {item.feature ? (
        <Link href={item.feature.href} onClick={onNavigate} className="group col-span-4 block">
          <div className="relative aspect-[16/10] overflow-hidden bg-sand">
            <SmartImage
              src={item.feature.image}
              alt={item.feature.title}
              fill
              sizes="30vw"
              className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-105"
            />
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="display-sm">{item.feature.title}</span>
            {item.feature.eyebrow ? <span className="label-xs text-stone">{item.feature.eyebrow}</span> : null}
          </div>
        </Link>
      ) : null}
    </div>
  );
}
