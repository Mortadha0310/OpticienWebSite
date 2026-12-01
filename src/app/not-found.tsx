import Link from "next/link";

export default function GlobalNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-start justify-center gap-6 px-[var(--gutter)]">
      <h1 className="display-lg">Page introuvable</h1>
      <Link href="/" className="text-[0.9375rem] font-semibold underline decoration-accent decoration-2 underline-offset-[0.3em]">
        Retour à l’accueil
      </Link>
    </main>
  );
}
