import Link from "next/link";

export default function GlobalNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-start justify-center gap-6 px-[var(--gutter)]">
      <p className="eyebrow text-stone">Erreur 404</p>
      <h1 className="display-lg">Page introuvable</h1>
      <Link href="/" className="link-underline text-sm uppercase tracking-[0.18em]">
        Retour à l’accueil
      </Link>
    </main>
  );
}
