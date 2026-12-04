import { Suspense } from "react";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { PageViewTracker } from "@/components/site/tracker";
import { getBrands, getCategories, getCollections, getSiteSettings } from "@/lib/data/site";
import { whatsappHref } from "@/lib/utils";
import { t } from "@/i18n";
import type { HeaderData, NavItem } from "@/components/site/nav-types";
import type { Brand, Category, Collection } from "@/types/models";

function buildNav(categories: Category[], collections: Collection[], brands: Brand[]): NavItem[] {
  const featured = collections.find((c) => c.is_featured && c.image_url) ?? collections.find((c) => c.image_url);
  const menuCategories = categories.filter((c) => c.show_in_menu && !c.parent_id);

  const categoryItems: NavItem[] = menuCategories.map((cat) => {
    const base = `/boutique/${cat.slug}`;
    const children = categories.filter((c) => c.parent_id === cat.id);
    return {
      label: cat.name,
      href: base,
      groups: [
        {
          title: "Pour",
          links: [
            { label: t.nav.women, href: `${base}?genre=femme` },
            { label: t.nav.men, href: `${base}?genre=homme` },
            { label: t.nav.kids, href: `${base}?genre=enfant` },
            { label: t.nav.unisex, href: `${base}?genre=unisexe` },
          ],
        },
        {
          title: "Sélection",
          links: [
            { label: t.nav.newArrivals, href: `${base}?nouveautes=1` },
            { label: "Les plus consultées", href: `${base}?tri=popular` },
            ...children.map((c) => ({ label: c.name, href: `/boutique/${c.slug}` })),
            { label: t.nav.allProducts, href: base },
          ],
        },
      ],
      feature: cat.image_url
        ? { title: cat.name, href: base, image: cat.image_url }
        : featured
          ? { title: featured.name, eyebrow: featured.eyebrow ?? undefined, href: `/collections/${featured.slug}`, image: featured.image_url }
          : undefined,
    };
  });

  const items: NavItem[] = [{ label: t.nav.home, href: "/" }, ...categoryItems, { label: "Essayage virtuel", href: "/essayage" }];

  if (collections.length) {
    const half = Math.ceil(collections.length / 2);
    items.push({
      label: t.nav.collections,
      href: "/collections",
      groups: [
        { title: t.nav.collections, links: collections.slice(0, half).map((c) => ({ label: c.name, href: `/collections/${c.slug}` })) },
        ...(collections.length > 1
          ? [{ title: " ", links: collections.slice(half).map((c) => ({ label: c.name, href: `/collections/${c.slug}` })) }]
          : []),
      ],
      feature: featured
        ? { title: featured.name, eyebrow: featured.eyebrow ?? undefined, href: `/collections/${featured.slug}`, image: featured.image_url }
        : undefined,
    });
  } else {
    items.push({ label: t.nav.collections, href: "/collections" });
  }

  if (brands.length) {
    const third = Math.ceil(brands.length / 3);
    const columns = [brands.slice(0, third), brands.slice(third, third * 2), brands.slice(third * 2)].filter((c) => c.length);
    items.push({
      label: t.nav.brands,
      href: "/marques",
      groups: columns.map((col, i) => ({
        title: i === 0 ? t.nav.brands : " ",
        links: col.map((b) => ({ label: b.name, href: `/marques/${b.slug}` })),
      })),
    });
  } else {
    items.push({ label: t.nav.brands, href: "/marques" });
  }

  items.push({ label: t.nav.about, href: "/a-propos" }, { label: t.nav.contact, href: "/contact" });
  return items;
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [settings, categories, collections, brands] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    getCollections(),
    getBrands(),
  ]);

  const headerData: HeaderData = {
    storeName: settings.store_name,
    logoUrl: settings.logo_url,
    items: buildNav(categories, collections, brands),
    contactHref: "/contact",
    whatsappHref: whatsappHref(settings.whatsapp, `Bonjour ${settings.store_name}, `),
    searchSuggestions: [
      ...categories.filter((c) => c.show_in_menu && !c.parent_id).map((c) => ({ label: c.name, href: `/boutique/${c.slug}` })),
      { label: t.nav.newArrivals, href: "/boutique?nouveautes=1" },
      { label: t.nav.collections, href: "/collections" },
      { label: t.nav.brands, href: "/marques" },
    ],
    demoNotice: settings.demo_notice,
  };

  return (
    <div
      className="flex min-h-dvh flex-col"
      style={settings.demo_notice ? ({ "--header-h": "100px" } as React.CSSProperties) : undefined}
    >
      <a
        href="#contenu"
        className="sr-only z-[60] bg-ink px-4 py-3 text-paper focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        Aller au contenu
      </a>
      <Header data={headerData} />
      <main id="contenu" className="flex-1 pt-[var(--header-h)] [body:has([data-hero])_&]:pt-0">
        {children}
      </main>
      <Footer settings={settings} categories={categories} />
      <Suspense fallback={null}>
        <PageViewTracker />
      </Suspense>
    </div>
  );
}
