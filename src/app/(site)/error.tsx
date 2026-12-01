"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n";

export default function SiteError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-x flex min-h-[70vh] flex-col justify-center py-24">
      <p className="eyebrow text-stone">Oups</p>
      <h1 className="display-lg mt-6 max-w-[16ch]">{t.common.error}</h1>
      <p className="mt-6 max-w-md text-stone">Le contenu n’a pas pu être chargé. Merci de réessayer dans un instant.</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button size="lg" onClick={() => unstable_retry()}>
          {t.common.retry}
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/">{t.common.backHome}</Link>
        </Button>
      </div>
    </section>
  );
}
