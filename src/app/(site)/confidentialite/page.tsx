import type { Metadata } from "next";
import { PageIntro } from "@/components/site/page-intro";
import { getSiteSettings } from "@/lib/data/site";
import { t } from "@/i18n";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Comment nous collectons, utilisons et protégeons vos données personnelles.",
  alternates: { canonical: "/confidentialite" },
};

export default async function PrivacyPage() {
  const s = await getSiteSettings();
  const contact = s.email ? <a href={`mailto:${s.email}`}>{s.email}</a> : <a href="/contact">notre page contact</a>;
  return (
    <>
      <PageIntro
        eyebrow="Informations légales"
        title={"Politique de\nconfidentialité"}
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.footer.privacy }]}
      />
      <article className="container-x py-14 md:py-20">
        <div className="prose-editorial max-w-3xl">
          <p>
            {s.store_name} attache une grande importance à la protection de vos données personnelles. Cette politique décrit les données
            collectées sur ce site, leur finalité et vos droits.
          </p>
          <h2>Données collectées</h2>
          <p>Nous collectons uniquement les données que vous nous transmettez volontairement via le formulaire de contact :</p>
          <ul>
            <li>nom et prénom ;</li>
            <li>numéro de téléphone ;</li>
            <li>adresse e-mail (facultative) ;</li>
            <li>objet et contenu de votre message, ainsi que le produit concerné le cas échéant.</li>
          </ul>
          <p>
            À des fins de sécurité (lutte contre le spam), une empreinte non réversible de votre adresse IP est conservée avec la demande. Aucune
            adresse IP n’est stockée en clair.
          </p>
          <h2>Mesure d’audience</h2>
          <p>
            Le site enregistre des statistiques de fréquentation anonymes (pages et produits consultés, clics vers WhatsApp ou le téléphone) afin
            d’améliorer notre offre. Ces statistiques n’utilisent pas de cookie publicitaire et ne permettent pas de vous identifier. Le réglage
            « Do Not Track » de votre navigateur est respecté.
          </p>
          <h2>Finalités</h2>
          <p>Vos données servent exclusivement à répondre à vos demandes d’information, de rendez-vous ou de service après-vente.</p>
          <h2>Durée de conservation</h2>
          <p>
            Les demandes de contact sont conservées le temps nécessaire à leur traitement puis supprimées, au plus tard trois ans après le dernier
            échange.
          </p>
          <h2>Destinataires</h2>
          <p>
            Les données sont destinées à l’équipe de {s.store_name}. Elles sont hébergées par notre prestataire technique et ne sont jamais
            vendues ni cédées à des tiers.
          </p>
          <h2>Vos droits</h2>
          <p>
            Vous disposez d’un droit d’accès, de rectification, d’opposition et de suppression de vos données. Pour l’exercer, contactez-nous :{" "}
            {contact}.
          </p>
          <h2>WhatsApp</h2>
          <p>
            Lorsque vous nous contactez via WhatsApp, vos échanges sont soumis à la politique de confidentialité de WhatsApp. Nous utilisons ces
            échanges uniquement pour vous répondre.
          </p>
        </div>
      </article>
    </>
  );
}
