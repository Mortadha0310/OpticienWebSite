import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal } from "@/components/site/motion";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons/social";
import { ContactForm } from "@/features/contact/contact-form";
import { getProductBySlug } from "@/lib/data/products";
import { getSiteSettings } from "@/lib/data/site";
import { openingHours, telHref, whatsappHref } from "@/lib/utils";
import { t } from "@/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Contact",
    description: `Contactez ${settings.store_name} : téléphone, WhatsApp, formulaire, adresse et horaires d’ouverture.`,
    alternates: { canonical: "/contact" },
  };
}

export default async function ContactPage(props: PageProps<"/contact">) {
  const settings = await getSiteSettings();
  const wa = whatsappHref(
    settings.whatsapp,
    `Bonjour ${settings.store_name}, `,
  );
  const tel = telHref(settings.phone);
  const hours = openingHours(settings.opening_hours);
  const address = [
    settings.address,
    [settings.postal_code, settings.city].filter(Boolean).join(" "),
    settings.country,
  ].filter(Boolean);
  const mapSrc = safeMapEmbed(settings.google_maps_embed_url);
  // Nothing filled in yet (no channel, address or hours): the form stands alone, centred.
  const hasInfo = !!(
    wa ||
    tel ||
    address.length ||
    settings.email ||
    hours.length
  );

  return (
    <>
      <PageIntro
        eyebrow={t.nav.contact}
        title={"Parlons de\nvotre regard"}
        description="Une question sur une monture, un conseil en verres ou un rendez-vous ? Écrivez-nous ou passez nous voir."
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.contact }]}
      />

      <section className="container-x grid gap-16 py-14 md:grid-cols-12 md:py-20">
        {hasInfo ? (
          <div className="md:col-span-5">
            <div className="space-y-10">
              {wa || tel ? (
                <Reveal className="flex flex-wrap gap-3">
                  {wa ? (
                    <Button asChild size="lg">
                      <a href={wa} target="_blank" rel="noopener noreferrer">
                        <WhatsAppIcon /> WhatsApp
                      </a>
                    </Button>
                  ) : null}
                  {tel ? (
                    <Button asChild variant="outline" size="lg">
                      <a href={tel}>
                        <Phone /> {t.common.call}
                      </a>
                    </Button>
                  ) : null}
                </Reveal>
              ) : null}

              <dl className="divide-y divide-line border-y border-line">
                {address.length ? (
                  <InfoRow
                    icon={<MapPin className="size-4" strokeWidth={1.4} />}
                    label="Adresse"
                  >
                    <address className="not-italic">
                      {address.map((l) => (
                        <span key={l} className="block">
                          {l}
                        </span>
                      ))}
                    </address>
                    {settings.google_maps_url ? (
                      <a
                        href={settings.google_maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-underline mt-2 inline-block text-sm"
                      >
                        Ouvrir l’itinéraire
                      </a>
                    ) : null}
                  </InfoRow>
                ) : null}
                {settings.phone ? (
                  <InfoRow
                    icon={<Phone className="size-4" strokeWidth={1.4} />}
                    label={t.contact.phone}
                  >
                    <a href={tel ?? undefined} className="hover:underline">
                      {settings.phone}
                    </a>
                  </InfoRow>
                ) : null}
                {settings.email ? (
                  <InfoRow
                    icon={<Mail className="size-4" strokeWidth={1.4} />}
                    label="E-mail"
                  >
                    <a
                      href={`mailto:${settings.email}`}
                      className="break-all hover:underline"
                    >
                      {settings.email}
                    </a>
                  </InfoRow>
                ) : null}
                {hours.length ? (
                  <InfoRow
                    icon={<Clock className="size-4" strokeWidth={1.4} />}
                    label={t.footer.hours}
                  >
                    <ul className="space-y-1">
                      {hours.map((h) => (
                        <li key={h.day} className="flex justify-between gap-6">
                          <span className="text-stone">{h.day}</span>
                          <span>{h.hours}</span>
                        </li>
                      ))}
                    </ul>
                  </InfoRow>
                ) : null}
              </dl>
            </div>
          </div>
        ) : null}

        <div
          className={hasInfo ? "md:col-span-7" : "md:col-span-8 md:col-start-3"}
        >
          <Reveal>
            <h2 className="display-md">Envoyez-nous un message</h2>
            <div className="mt-10">
              <Suspense fallback={<ContactForm />}>
                <FormWithProduct searchParams={props.searchParams} />
              </Suspense>
            </div>
          </Reveal>
        </div>
      </section>

      {mapSrc ? (
        <section className="border-t border-line">
          <iframe
            src={mapSrc}
            title={`Plan d’accès — ${settings.store_name}`}
            className="h-[60vh] min-h-96 w-full grayscale-[0.6]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </section>
      ) : null}
    </>
  );
}

async function FormWithProduct({
  searchParams,
}: {
  searchParams: PageProps<"/contact">["searchParams"];
}) {
  const sp = await searchParams;
  const slug = typeof sp.produit === "string" ? sp.produit.slice(0, 120) : null;
  const product = slug ? await getProductBySlug(slug) : null;
  return (
    <ContactForm
      product={
        product
          ? { id: product.id, name: product.name, reference: product.reference }
          : null
      }
    />
  );
}

function InfoRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[2rem_1fr] gap-3 py-6">
      <span className="mt-0.5 text-accent-ink">{icon}</span>
      <div>
        <dt className="label-xs text-stone">{label}</dt>
        <dd className="mt-2 leading-relaxed">{children}</dd>
      </div>
    </div>
  );
}

/** Only Google Maps embeds are allowed in the iframe. */
function safeMapEmbed(url: string | null) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const okHost =
      u.hostname === "www.google.com" ||
      u.hostname === "maps.google.com" ||
      u.hostname.endsWith(".google.com");
    return u.protocol === "https:" && okHost && u.pathname.includes("/maps")
      ? u.toString()
      : null;
  } catch {
    return null;
  }
}
