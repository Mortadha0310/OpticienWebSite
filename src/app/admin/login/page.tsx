import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/admin/login-form";
import { getSiteSettings } from "@/lib/data/site";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage(props: PageProps<"/admin/login">) {
  const settings = await getSiteSettings();
  return (
    <main className="grid min-h-dvh md:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-ink p-12 text-paper md:flex">
        <p className="font-display text-3xl">{settings.store_name}</p>
        <div>
          <p className="eyebrow text-white/50">Espace administration</p>
          <p className="display-lg mt-6 max-w-[12ch]">
            Gérez votre boutique, <em className="text-accent">simplement</em>.
          </p>
        </div>
        <p className="text-xs text-white/40">Accès réservé aux administrateurs.</p>
      </div>
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <p className="font-display text-3xl md:hidden">{settings.store_name}</p>
          <h1 className="mt-6 font-display text-5xl leading-none md:mt-0">Connexion</h1>
          <p className="mt-3 text-sm text-stone">Identifiez-vous avec votre compte administrateur.</p>
          {!isSupabaseConfigured() ? (
            <p className="mt-6 border border-danger/30 bg-danger/5 p-4 text-sm text-danger">
              Supabase n’est pas configuré : renseignez les variables d’environnement (voir README).
            </p>
          ) : null}
          <div className="mt-10">
            <Suspense fallback={<LoginForm next="/admin" />}>
              <LoginWithNext searchParams={props.searchParams} />
            </Suspense>
          </div>
        </div>
      </div>
    </main>
  );
}

async function LoginWithNext({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const sp = await searchParams;
  return <LoginForm next={typeof sp.next === "string" ? sp.next : "/admin"} />;
}
