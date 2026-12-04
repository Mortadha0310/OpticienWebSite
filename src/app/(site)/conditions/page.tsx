import type { Metadata } from "next";
import { PageIntro } from "@/components/site/page-intro";
import { getSiteSettings } from "@/lib/data/site";
import { t } from "@/i18n";
import { currencyName } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Conditions générales",
  description: "Conditions d’utilisation du site et informations sur les produits présentés.",
  alternates: { canonical: "/conditions" },
};

export default async function TermsPage() {
  const s = await getSiteSettings();
  const address = [s.address, [s.postal_code, s.city].filter(Boolean).join(" "), s.country].filter(Boolean).join(", ");
  return (
    <>
      <PageIntro
        eyebrow="Informations légales"
        title={"Conditions\ngénérales"}
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.footer.terms }]}
      />
      <article className="container-x py-14 md:py-20">
        <div className="prose-editorial max-w-3xl">
          <h2>Objet</h2>
          <p>
            Le présent site a pour objet de présenter les montures, collections et services proposés par {s.store_name}
            {address ? ` (${address})` : ""}. Il ne permet pas de paiement en ligne : toute commande est réalisée directement auprès de la
            boutique.
          </p>
          <h2>Produits et prix</h2>
          <p>
            Les photographies et descriptions sont aussi fidèles que possible mais n’ont pas de valeur contractuelle. Les prix indiqués
            concernent la monture seule, sont exprimés en {currencyName(s.currency)} et peuvent évoluer. La disponibilité affichée est indicative et doit être
            confirmée par la boutique.
          </p>
          <h2>Demandes d’information</h2>
          <p>
            Les demandes envoyées par formulaire, WhatsApp ou téléphone n’engagent ni le client ni la boutique. Un devis personnalisé est établi
            avant toute commande, notamment pour les verres correcteurs.
          </p>
          <h2>Propriété intellectuelle</h2>
          <p>
            Les contenus du site (textes, photographies, logos, mise en page) sont protégés. Toute reproduction sans autorisation préalable est
            interdite. Les marques citées appartiennent à leurs propriétaires respectifs.
          </p>
          <h2>Responsabilité</h2>
          <p>
            {s.store_name} s’efforce d’assurer l’exactitude des informations publiées mais ne saurait être tenu responsable d’erreurs ou
            d’omissions, ni d’une indisponibilité temporaire du site.
          </p>
          <h2>Données personnelles</h2>
          <p>
            Le traitement de vos données est décrit dans notre <a href="/confidentialite">politique de confidentialité</a>.
          </p>
          <h2>Contact</h2>
          <p>
            Pour toute question relative à ces conditions, rendez-vous sur <a href="/contact">notre page contact</a>
            {s.email ? (
              <>
                {" "}
                ou écrivez-nous à <a href={`mailto:${s.email}`}>{s.email}</a>
              </>
            ) : null}
            .
          </p>
        </div>
      </article>
    </>
  );
}
