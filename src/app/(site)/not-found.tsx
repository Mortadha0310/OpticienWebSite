import Link from "next/link";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[70vh] flex-col justify-center py-24">
      <p className="eyebrow text-stone">Erreur 404</p>
      <h1 className="display-xl mt-6 max-w-[12ch]">
        Page <em>introuvable</em>
      </h1>
      <p className="mt-8 max-w-md leading-relaxed text-stone">
        La page que vous cherchez n’existe pas ou n’est plus disponible. Le modèle a peut-être quitté la boutique.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/boutique">{t.nav.shop}</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/">{t.common.backHome}</Link>
        </Button>
      </div>
    </section>
  );
}
