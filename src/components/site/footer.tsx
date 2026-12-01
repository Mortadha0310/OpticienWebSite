import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { t } from "@/i18n";
import { telHref, whatsappHref } from "@/lib/utils";
import { socialIcons, socialLabels, WhatsAppIcon } from "@/components/icons/social";
import type { Category, SiteSettings } from "@/types/models";
import { Logo } from "./logo";
import { FooterYear } from "./footer-year";

export function Footer({ settings, categories }: { settings: SiteSettings; categories: Category[] }) {
  const wa = whatsappHref(settings.whatsapp);
  const tel = telHref(settings.phone);
  const socials = (Object.keys(socialIcons) as (keyof typeof socialIcons)[]).filter((k) => !!settings.socials[k]);
  const hours = settings.opening_hours.filter((h) => h.day && h.hours);
  const addressLines = [settings.address, [settings.postal_code, settings.city].filter(Boolean).join(" "), settings.country].filter(
    (l): l is string => !!l && l.trim().length > 0,
  );

  const navLinks = [
    { label: t.nav.home, href: "/" },
    ...categories.filter((c) => c.show_in_menu && !c.parent_id).map((c) => ({ label: c.name, href: `/boutique/${c.slug}` })),
    { label: t.nav.shop, href: "/boutique" },
    { label: t.nav.collections, href: "/collections" },
    { label: t.nav.brands, href: "/marques" },
    { label: t.nav.about, href: "/a-propos" },
    { label: t.nav.contact, href: "/contact" },
  ];

  return (
    <footer className="mt-auto bg-ink text-paper">
      <div className="container-x pt-20 md:pt-28">
        <div className="grid gap-10 border-b border-white/15 pb-16 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="eyebrow text-white/50">{settings.store_name}</p>
            <p className="display-lg mt-6 max-w-[14ch]">
              Prenez le temps de bien <em className="text-accent">voir</em>.
            </p>
          </div>
          <div className="flex flex-col items-start justify-end gap-4 md:col-span-5 md:items-end">
            <Link
              href="/contact"
              className="group inline-flex items-center gap-3 border border-white/40 px-7 py-4 text-[0.75rem] font-semibold uppercase tracking-[0.18em] transition-colors hover:bg-paper hover:text-ink"
            >
              {t.common.contactUs}
              <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            {wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-white"
              >
                <WhatsAppIcon className="size-4" /> {t.common.whatsapp}
              </a>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-16 md:grid-cols-12">
          <div className="col-span-2 md:col-span-3">
            <Logo name={settings.store_name} logoUrl={settings.logo_url} className="[filter:brightness(0)_invert(1)]" />
            {settings.tagline ? <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">{settings.tagline}</p> : null}
          </div>

          <div className="md:col-span-2">
            <p className="label-xs text-white/45">{t.footer.navigation}</p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-white/80 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="label-xs text-white/45">{t.footer.visit}</p>
            <div className="mt-5 space-y-3 text-sm text-white/80">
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
                <a href={settings.google_maps_url} target="_blank" rel="noopener noreferrer" className="link-underline inline-block">
                  Itinéraire
                </a>
              ) : null}
              {tel ? (
                <a href={tel} className="block hover:text-white">
                  {settings.phone}
                </a>
              ) : null}
              {settings.email ? (
                <a href={`mailto:${settings.email}`} className="block break-all hover:text-white">
                  {settings.email}
                </a>
              ) : null}
            </div>
          </div>

          <div className="col-span-2 md:col-span-3">
            <p className="label-xs text-white/45">{t.footer.hours}</p>
            {hours.length ? (
              <dl className="mt-5 space-y-1.5 text-sm">
                {hours.map((h) => (
                  <div key={h.day} className="flex justify-between gap-4">
                    <dt className="text-white/55">{h.day}</dt>
                    <dd className="text-end text-white/85">{h.hours}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-5 text-sm text-white/55">
                <Link href="/contact" className="link-underline">
                  Nous contacter
                </Link>
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <p className="label-xs text-white/45">{t.footer.follow}</p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {socials.map((key) => {
                const Icon = socialIcons[key];
                return (
                  <li key={key}>
                    <a
                      href={settings.socials[key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 text-white/80 hover:text-white"
                    >
                      <Icon className="size-4" /> {socialLabels[key]}
                    </a>
                  </li>
                );
              })}
              {wa ? (
                <li>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 text-white/80 hover:text-white">
                    <WhatsAppIcon className="size-4" /> WhatsApp
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/15 py-8 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p>
            © <FooterYear /> {settings.store_name}. {t.footer.rights}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link href="/faq" className="hover:text-white">
                {t.footer.faq}
              </Link>
            </li>
            <li>
              <Link href="/confidentialite" className="hover:text-white">
                {t.footer.privacy}
              </Link>
            </li>
            <li>
              <Link href="/conditions" className="hover:text-white">
                {t.footer.terms}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
