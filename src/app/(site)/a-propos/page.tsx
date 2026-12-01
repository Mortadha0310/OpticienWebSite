import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/site/page-intro";
import { ImageReveal, LineReveal, Reveal } from "@/components/site/motion";
import { SmartImage } from "@/components/ui/smart-image";
import { Button } from "@/components/ui/button";
import { getHomepageSections, getSiteSettings } from "@/lib/data/site";
import { pad } from "@/lib/utils";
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

      <section className="container-x grid gap-12 pb-24 md:grid-cols-12 md:pb-36">
        <ImageReveal className="aspect-[4/5] bg-sand md:col-span-6">
          <SmartImage src={about.image_url} alt={settings.store_name} fill priority sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
        </ImageReveal>
        <div className="flex flex-col justify-center md:col-span-5 md:col-start-8">
          <LineReveal text={"Une maison\nd’opticiens"} className="display-md" italicLines={[1]} />
          <Reveal delay={0.15}>
            <div className="prose-editorial mt-8 whitespace-pre-line">
              {about.body ||
                "Choisir des lunettes, c’est choisir un objet que l’on porte chaque jour. Nous prenons le temps de vous écouter, d’analyser vos besoins visuels et de vous conseiller la monture qui accompagnera votre regard.\n\nDe la sélection des montures à l’ajustement final, chaque étape est réalisée avec soin, en boutique, par des professionnels de la vue."}
            </div>
          </Reveal>
        </div>
      </section>

      {values.length || services.length ? (
        <section className="border-t border-line bg-sand py-24 md:py-36">
          <div className="container-x">
            <Reveal y={10}>
              <p className="eyebrow text-stone">Nos engagements</p>
            </Reveal>
            <ul className="mt-12 grid gap-px bg-line md:grid-cols-2 lg:grid-cols-3">
              {(values.length ? values : services).map((item, i) => (
                <Reveal as="li" key={item.title} delay={(i % 3) * 0.06} className="bg-sand p-8 md:p-10">
                  <span className="font-display text-2xl italic text-accent">{pad(i + 1)}</span>
                  <h2 className="mt-6 font-display text-3xl leading-tight">{item.title}</h2>
                  <p className="mt-4 leading-relaxed text-stone">{item.body}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="container-x flex flex-col items-start gap-8 py-24 md:flex-row md:items-end md:justify-between md:py-32">
        <LineReveal text={"Venez nous\nrendre visite"} className="display-lg" italicLines={[1]} />
        <div className="flex flex-wrap gap-3">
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
