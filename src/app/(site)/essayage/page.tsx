import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { Breadcrumbs } from "@/components/site/page-intro";
import { TryOnStudio } from "@/features/tryon/tryon-studio";
import { getTryOnCatalog } from "@/lib/data/tryon";
import { getSiteSettings } from "@/lib/data/site";
import { t } from "@/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: "Essayage virtuel",
    description: `Essayez les montures de ${settings.store_name} sur votre visage, avec la caméra ou une photo, puis venez les ajuster en boutique.`,
    alternates: { canonical: "/essayage" },
  };
}

export default function TryOnPage(props: PageProps<"/essayage">) {
  return (
    <>
      <section className="container-x pb-6 pt-8 md:pt-10">
        <Breadcrumbs items={[{ label: t.nav.home, href: "/" }, { label: "Essayage virtuel" }]} />
        <div className="mt-8 grid gap-4 md:mt-10 md:grid-cols-12 md:items-end">
          <h1 className="display-lg md:col-span-7">Essayez les montures sur votre visage</h1>
          <p className="max-w-[46ch] text-[1.0625rem] leading-relaxed text-stone md:col-span-5">
            Avec la caméra ou une photo de face. La monture se pose sur vos yeux ; ajustez-la, comparez, puis venez la faire régler en boutique.
          </p>
        </div>
      </section>
      <section className="container-x pb-20 pt-4 md:pb-28">
        <Suspense
          fallback={
            <div className="grid min-h-[50vh] place-items-center rounded-[32px] bg-white text-stone">
              <Loader2 className="size-6 animate-spin" />
            </div>
          }
        >
          <Studio searchParams={props.searchParams} />
        </Suspense>
      </section>
    </>
  );
}

async function Studio({ searchParams }: { searchParams: PageProps<"/essayage">["searchParams"] }) {
  const [settings, frames, params] = await Promise.all([getSiteSettings(), getTryOnCatalog(), searchParams]);
  const produit = typeof params.produit === "string" ? params.produit : null;
  if (!frames.length) {
    return <p className="rounded-3xl bg-white p-8 text-stone">Les montures à essayer arrivent bientôt.</p>;
  }
  return <TryOnStudio frames={frames} initialSlug={produit} currency={settings.currency} whatsapp={settings.whatsapp} />;
}
