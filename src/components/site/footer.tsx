import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { t } from "@/i18n";
import { openingHours, telHref, whatsappHref } from "@/lib/utils";
import {
  socialIcons,
  socialLabels,
  WhatsAppIcon,
} from "@/components/icons/social";
import type { Category, SiteSettings } from "@/types/models";
import { Logo } from "./logo";
import { FooterYear } from "./footer-year";
import { FooterCta } from "./footer-cta";

export function Footer({
  settings,
  categories,
}: {
  settings: SiteSettings;
  categories: Category[];
}) {
  const wa = whatsappHref(settings.whatsapp);
  const tel = telHref(settings.phone);
  const socials = (
    Object.keys(socialIcons) as (keyof typeof socialIcons)[]
  ).filter((k) => !!settings.socials[k]);
  const hours = openingHours(settings.opening_hours);
  const addressLines = [
    settings.address,
    [settings.postal_code, settings.city].filter(Boolean).join(" "),
    settings.country,
  ].filter((l): l is string => !!l && l.trim().length > 0);

  const shopLinks = [
    ...categories
      .filter((c) => c.show_in_menu && !c.parent_id)
      .map((c) => ({ label: c.name, href: `/boutique/${c.slug}` })),
    { label: "Toutes les montures", href: "/boutique" },
    { label: t.nav.collections, href: "/collections" },
    { label: t.nav.brands, href: "/marques" },
  ];
  const houseLinks = [
    { label: "Essayage virtuel", href: "/essayage" },
    { label: t.nav.about, href: "/a-propos" },
    { label: t.nav.contact, href: "/contact" },
    { label: t.footer.faq, href: "/faq" },
  ];
  const linkColumns = [
    { title: "Boutique", links: shopLinks },
    { title: "La maison", links: houseLinks },
  ];

  return (
    <footer className="tain mt-auto">
      <div className="container-x">
        <FooterCta>
          <div className="grid gap-10 border-b border-[var(--tain-line)] pb-14 pt-16 md:grid-cols-12 md:items-end md:pt-24">
            <div className="md:col-span-7">
              <p className="display-lg max-w-[16ch]">
                Essayez en ligne, puis venez les ajuster en boutique.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 md:col-span-5 md:justify-end">
              <Link
                href="/essayage"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-accent-ink"
              >
                Essayer sur mon visage
                <ArrowUpRight className="size-4" strokeWidth={2} />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 items-center rounded-full border border-on-tain/25 px-6 text-[0.9375rem] font-semibold transition-colors hover:border-on-tain"
              >
                Réserver en boutique
              </Link>
              {wa ? (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-on-tain-muted transition-colors hover:text-on-tain"
                >
                  <WhatsAppIcon className="size-4" /> {t.common.whatsapp}
                </a>
              ) : null}
            </div>
          </div>
        </FooterCta>

        <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-16 md:grid-cols-12">
          <div className="col-span-2 md:col-span-4">
            <Logo
              name={settings.store_name}
              logoUrl={settings.logo_url}
              className="text-on-tain"
            />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-on-tain-muted">
              {settings.tagline ||
                "Opticien indépendant : examen de vue, atelier de montage et d’ajustement, conseil pour choisir la monture qui va à votre visage."}
            </p>
          </div>

          {linkColumns.map((col) => (
            <nav
              key={col.title}
              aria-label={col.title}
              className="md:col-span-2"
            >
              <p className="label-xs text-on-tain-muted">{col.title}</p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-on-tain/85 transition-colors hover:text-on-tain"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {addressLines.length ||
          settings.google_maps_url ||
          tel ||
          settings.email ? (
            <div className="md:col-span-2">
              <p className="label-xs text-on-tain-muted">{t.footer.visit}</p>
              <div className="mt-5 space-y-3 text-sm text-on-tain/85">
                {addressLines.length ? (
                  <address className="not-italic leading-relaxed">
                    {addressLines.map((l) => (
                      <span key={l} className="block">
                        {l}
                      </span>
                    ))}
                  </address>
                ) : null}
                {settings.google_maps_url ? (
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline inline-block"
                  >
                    Itinéraire
                  </a>
                ) : null}
                {tel ? (
                  <a href={tel} className="block hover:text-on-tain">
                    {settings.phone}
                  </a>
                ) : null}
                {settings.email ? (
                  <a
                    href={`mailto:${settings.email}`}
                    className="block break-all hover:text-on-tain"
                  >
                    {settings.email}
                  </a>
                ) : null}
              </div>
            </div>
          ) : null}

          {hours.length ? (
            <div className="col-span-2 md:col-span-3">
              <p className="label-xs text-on-tain-muted">{t.footer.hours}</p>
              <dl className="mt-5 space-y-1.5 text-sm">
                {hours.map((h) => (
                  <div key={h.day} className="flex justify-between gap-4">
                    <dt className="text-on-tain-muted">{h.day}</dt>
                    <dd className="text-end text-on-tain">{h.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {socials.length || wa ? (
            <div className="md:col-span-2">
              <p className="label-xs text-on-tain-muted">{t.footer.follow}</p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {socials.map((key) => {
                  const Icon = socialIcons[key];
                  return (
                    <li key={key}>
                      <a
                        href={settings.socials[key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2.5 text-on-tain/85 hover:text-on-tain"
                      >
                        <Icon className="size-4" /> {socialLabels[key]}
                      </a>
                    </li>
                  );
                })}
                {wa ? (
                  <li>
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 text-on-tain/85 hover:text-on-tain"
                    >
                      <WhatsAppIcon className="size-4" /> WhatsApp
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 border-t border-[var(--tain-line)] py-8 text-xs text-on-tain-muted md:flex-row md:items-center md:justify-between">
          <p>
            © <FooterYear /> {settings.store_name}. {t.footer.rights}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link href="/faq" className="hover:text-on-tain">
                {t.footer.faq}
              </Link>
            </li>
            <li>
              <Link href="/confidentialite" className="hover:text-on-tain">
                {t.footer.privacy}
              </Link>
            </li>
            <li>
              <Link href="/conditions" className="hover:text-on-tain">
                {t.footer.terms}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
