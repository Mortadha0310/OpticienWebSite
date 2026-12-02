import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/site/page-intro";
import { ImageReveal, Reveal } from "@/components/site/motion";
import { SmartImage } from "@/components/ui/smart-image";
import { Button } from "@/components/ui/button";
import { getHomepageSections, getSiteSettings } from "@/lib/data/site";
import { t } from "@/i18n";
import type { HomepageSection } from "@/lib/validation/homepage";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "À propos",
    description: settings.about_content.intro || `Découvrez ${settings.store_name}, votre opticien : conseil, sélection de montures et accompagnement personnalisé.`,
    alternates: { canonical: "/a-propos" },
  };
}

export default async function AboutPage() {
  const [settings, sections] = await Promise.all([getSiteSettings(), getHomepageSections()]);
  const about = settings.about_content;
  const services = (sections.find((s) => s.key === "services") as HomepageSection<"services"> | undefined)?.content.items ?? [];
  const values = about.values?.filter((v) => v.title) ?? [];

  return (
    <>
      <PageIntro
        eyebrow={t.nav.about}
        title={about.title || settings.store_name}
        description={about.intro || settings.tagline}
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.about }]}
      />

      <section className="container-x grid gap-12 py-20 md:grid-cols-12 md:py-28">
        <ImageReveal className="aspect-[4/5] bg-sand md:col-span-6">
          <SmartImage src={about.image_url} alt={settings.store_name} fill priority sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
        </ImageReveal>
        <div className="flex flex-col justify-center md:col-span-5 md:col-start-8">
          <h2 className="display-md">Une boutique d’opticiens, un atelier sur place</h2>
          <Reveal delay={0.15}>
            <div className="prose-editorial mt-8 whitespace-pre-line">
              {about.body ||
                "Choisir des lunettes, c’est choisir un objet que l’on porte chaque jour. Nous prenons le temps de vous écouter, d’analyser vos besoins visuels et de vous conseiller la monture qui accompagnera votre regard.\n\nDe la sélection des montures à l’ajustement final, chaque étape est réalisée avec soin, en boutique, par des professionnels de la vue."}
            </div>
          </Reveal>
        </div>
      </section>

      {values.length || services.length ? (
        <section className="tain py-20 md:py-28">
          <div className="container-x">
            <h2 className="display-lg">Ce que nous faisons pour vous</h2>
            <ul className="mt-12 grid gap-3 md:grid-cols-2">
              {(values.length ? values : services).map((item, i) => (
                <Reveal as="li" key={item.title} delay={(i % 2) * 0.06} className="rounded-3xl bg-tain-raised p-8 md:p-10">
                  <h3 className="display-sm">{item.title}</h3>
                  <p className="mt-4 leading-relaxed text-on-tain-muted">{item.body}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="container-x flex flex-col items-start gap-8 py-24 md:flex-row md:items-end md:justify-between md:py-32">
        <h2 className="display-lg max-w-[14ch]">Venez essayer en boutique</h2>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="accent" size="lg">
            <Link href="/essayage">Essayer en ligne</Link>
          </Button>
          <Button asChild size="lg">
            <Link href="/contact">{t.common.contactUs}</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/boutique">{t.nav.shop}</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
