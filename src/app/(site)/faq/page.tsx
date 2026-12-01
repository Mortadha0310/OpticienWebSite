import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/site/page-intro";
import { Reveal } from "@/components/site/motion";
import { JsonLd } from "@/components/site/json-ld";
import { Button } from "@/components/ui/button";
import { FaqAccordion } from "@/features/contact/faq-accordion";
import { t } from "@/i18n";

export const metadata: Metadata = {
  title: "Questions fréquentes",
  description: "Réponses aux questions les plus fréquentes : choix des montures, verres, rendez-vous, ajustements et service après-vente.",
  alternates: { canonical: "/faq" },
};

const FAQ = [
  {
    group: "Montures & conseils",
    items: [
      {
        q: "Puis-je réserver une monture vue sur le site ?",
        a: "Oui. Depuis la fiche produit, cliquez sur « Demander des informations » pour nous écrire sur WhatsApp ou via le formulaire. Nous vérifions la disponibilité et pouvons mettre la monture de côté pour votre essayage en boutique.",
      },
      {
        q: "Comment choisir une monture adaptée à mon visage ?",
        a: "La forme du visage, l’écart entre les yeux, la largeur du nez et votre correction influencent le choix. En boutique, un opticien vous guide et vous fait essayer plusieurs modèles pour trouver le bon équilibre entre confort et style.",
      },
      {
        q: "Les prix affichés incluent-ils les verres ?",
        a: "Les prix affichés correspondent à la monture seule. Le prix des verres dépend de votre correction et des options choisies ; nous établissons un devis personnalisé avant toute commande.",
      },
    ],
  },
  {
    group: "Verres & ordonnance",
    items: [
      {
        q: "Ai-je besoin d’une ordonnance ?",
        a: "Pour réaliser des lunettes correctrices, une ordonnance en cours de validité est généralement nécessaire. Apportez-la lors de votre visite ou envoyez-la nous pour préparer votre devis.",
      },
      {
        q: "Quels types de verres proposez-vous ?",
        a: "Verres unifocaux, progressifs, verres filtrants pour les écrans, traitements antireflet, verres solaires correcteurs ou polarisés : nous vous orientons vers les verres adaptés à vos usages.",
      },
    ],
  },
  {
    group: "Service & après-vente",
    items: [
      {
        q: "Proposez-vous l’ajustement et l’entretien de mes lunettes ?",
        a: "Oui, nous ajustons vos lunettes pour un confort optimal et assurons leur entretien (nettoyage, resserrage, remplacement de plaquettes). N’hésitez pas à passer en boutique.",
      },
      {
        q: "Comment vous contacter rapidement ?",
        a: "Le plus simple est WhatsApp ou le téléphone, accessibles depuis la page Contact. Vous pouvez aussi utiliser le formulaire : nous vous répondons dans les meilleurs délais.",
      },
    ],
  },
];

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.flatMap((g) => g.items).map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageIntro
        eyebrow={t.footer.faq}
        title={"Questions\nfréquentes"}
        description="Tout ce qu’il faut savoir avant de venir nous voir."
        crumbs={[{ label: t.nav.home, href: "/" }, { label: "FAQ" }]}
      />
      <section className="container-x grid gap-16 pb-28 md:grid-cols-12">
        <div className="space-y-16 md:col-span-8">
          {FAQ.map((group) => (
            <Reveal key={group.group}>
              <h2 className="label-xs text-stone">{group.group}</h2>
              <FaqAccordion items={group.items} />
            </Reveal>
          ))}
        </div>
        <aside className="md:col-span-3 md:col-start-10">
          <div className="border border-line bg-white p-8 md:sticky md:top-[calc(var(--header-h)+2rem)]">
            <p className="display-sm">Une autre question ?</p>
            <p className="mt-3 text-sm leading-relaxed text-stone">Notre équipe vous répond avec plaisir.</p>
            <Button asChild className="mt-6 w-full">
              <Link href="/contact">{t.common.contactUs}</Link>
            </Button>
          </div>
        </aside>
      </section>
    </>
  );
}
