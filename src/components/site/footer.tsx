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

  const linkColumns = [
    {
      title: "Boutique",
      links: [
        ...categories
          .filter((c) => c.show_in_menu && !c.parent_id)
          .map((c) => ({ label: c.name, href: `/boutique/${c.slug}` })),
        { label: "Toutes les montures", href: "/boutique" },
        { label: t.nav.collections, href: "/collections" },
        { label: t.nav.brands, href: "/marques" },
      ],
    },
    {
      title: "L’atelier",
      links: [
        { label: "Essayage virtuel", href: "/essayage" },
        { label: t.nav.about, href: "/a-propos" },
        { label: t.nav.contact, href: "/contact" },
        { label: t.footer.faq, href: "/faq" },
      ],
    },
  ];
  const hasVisit = !!(
    addressLines.length ||
    settings.google_maps_url ||
    tel ||
    settings.email
  );

  return (
    <footer className="bench mt-auto">
      <div aria-hidden className="ruler text-on-bench-muted" />
      <div className="container-x">
        <FooterCta>
          <div className="grid gap-10 border-b border-[var(--bench-line)] pb-14 pt-16 md:grid-cols-12 md:items-end md:pt-24">
            <div className="md:col-span-7">
              <p className="display-lg max-w-[16ch]">
                Passez à l’atelier essayer vos prochaines lunettes.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 md:col-span-5 md:justify-end">
              <Link
                href="/contact"
                className="inline-flex h-12 items-center gap-2 bg-accent px-6 text-[0.9375rem] font-semibold text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)] transition-colors hover:bg-[#c99a4c]"
              >
                Réserver un essai
                <ArrowUpRight className="size-4" strokeWidth={2} />
              </Link>
              <Link
                href="/essayage"
                className="inline-flex h-12 items-center border border-on-bench/40 px-6 text-[0.9375rem] font-semibold text-on-bench transition-colors hover:border-on-bench hover:bg-on-bench hover:text-bench"
              >
                Essayer sur mon visage
              </Link>
              {wa ? (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-on-bench-muted transition-colors hover:text-on-bench"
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
              className="[filter:brightness(0)_invert(1)]"
            />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-on-bench-muted">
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
              <p className="label-xs text-on-bench-muted">{col.title}</p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-on-bench/85 transition-colors hover:text-on-bench"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {hasVisit ? (
            <div className="md:col-span-2">
              <p className="label-xs text-on-bench-muted">{t.footer.visit}</p>
              <div className="mt-5 space-y-3 text-sm text-on-bench/85">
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
                  <a href={tel} className="block hover:text-on-bench">
                    {settings.phone}
                  </a>
                ) : null}
                {settings.email ? (
                  <a
                    href={`mailto:${settings.email}`}
                    className="block break-all hover:text-on-bench"
                  >
                    {settings.email}
                  </a>
                ) : null}
              </div>
            </div>
          ) : null}

          {hours.length ? (
            <div className="col-span-2 md:col-span-3">
              <p className="label-xs text-on-bench-muted">{t.footer.hours}</p>
              <dl className="mt-5 space-y-1.5 text-sm">
                {hours.map((h) => (
                  <div key={h.day} className="flex justify-between gap-4">
                    <dt className="text-on-bench-muted">{h.day}</dt>
                    <dd className="text-end text-on-bench">{h.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {socials.length || wa ? (
            <div className="md:col-span-2">
              <p className="label-xs text-on-bench-muted">{t.footer.follow}</p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {socials.map((key) => {
                  const Icon = socialIcons[key];
                  return (
                    <li key={key}>
                      <a
                        href={settings.socials[key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2.5 text-on-bench/85 hover:text-on-bench"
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
                      className="inline-flex items-center gap-2.5 text-on-bench/85 hover:text-on-bench"
                    >
                      <WhatsAppIcon className="size-4" /> WhatsApp
                    </a>
                  </li>
                ) : null}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 border-t border-[var(--bench-line)] py-8 text-xs text-on-bench-muted md:flex-row md:items-center md:justify-between">
          <p>
            © <FooterYear /> {settings.store_name}. {t.footer.rights}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link href="/faq" className="hover:text-on-bench">
                {t.footer.faq}
              </Link>
            </li>
            <li>
              <Link href="/confidentialite" className="hover:text-on-bench">
                {t.footer.privacy}
              </Link>
            </li>
            <li>
              <Link href="/conditions" className="hover:text-on-bench">
                {t.footer.terms}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
