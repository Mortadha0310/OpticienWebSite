import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowUpRight, Eye, MessageCircle, Package, PackageCheck, PackageX, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { getDashboardData, getSettingsAdmin } from "@/lib/admin/queries";
import { AdminPageHeader } from "@/components/admin/page-header";
import { AdminCard, EmptyState, StatusPill } from "@/components/admin/ui";
import { ActivityChart } from "@/components/admin/activity-chart";
import { SmartImage } from "@/components/ui/smart-image";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Tableau de bord" };

const STATUS = {
  new: { label: "Nouvelle", tone: "amber" },
  contacted: { label: "Contactée", tone: "neutral" },
  completed: { label: "Traitée", tone: "green" },
} as const;

export default async function DashboardPage() {
  const { supabase } = await requireAdmin();
  const [data, settings] = await Promise.all([getDashboardData(supabase), getSettingsAdmin(supabase)]);
  const missing = [
    !settings.phone && "téléphone",
    !settings.whatsapp && "WhatsApp",
    !settings.address && "adresse",
    !settings.opening_hours.some((h) => h.hours) && "horaires",
    !settings.email && "e-mail",
  ].filter(Boolean) as string[];

  const stats = [
    { label: "Produits", value: data.counts.products, hint: `${data.counts.published} publiés`, icon: Package, href: "/admin/produits" },
    { label: "Disponibles", value: data.counts.available, hint: "En stock ou dernières pièces", icon: PackageCheck, href: "/admin/produits" },
    { label: "Indisponibles", value: data.counts.unavailable, hint: "Rupture ou sur commande", icon: PackageX, href: "/admin/produits" },
    { label: "Demandes", value: data.counts.requests, hint: `${data.counts.newRequests} nouvelle(s)`, icon: MessageCircle, href: "/admin/demandes" },
  ];

  return (
    <>
      <AdminPageHeader
        title="Tableau de bord"
        description={`Vue d’ensemble de ${settings.store_name}.`}
        actions={
          <Button asChild>
            <Link href="/admin/produits/nouveau">
              <Plus /> Nouveau produit
            </Link>
          </Button>
        }
      />

      {missing.length ? (
        <div className="mb-8 flex flex-col gap-3 border border-accent/40 bg-accent/10 p-5 text-sm md:flex-row md:items-center md:justify-between">
          <p className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-accent" />
            <span>
              Informations de la boutique à compléter : <strong>{missing.join(", ")}</strong>. Elles s’affichent sur le site (contact,
              pied de page, WhatsApp).
            </span>
          </p>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/parametres">Compléter</Link>
          </Button>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.label} href={s.href} className="group border border-line bg-white p-5 transition-colors hover:border-ink md:p-6">
              <div className="flex items-center justify-between text-stone">
                <span className="label-xs">{s.label}</span>
                <Icon className="size-4" strokeWidth={1.5} />
              </div>
              <p className="mt-4 font-display text-5xl leading-none tabular-nums">{s.value}</p>
              <p className="mt-2 text-xs text-stone">{s.hint}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <AdminCard title="Activité du site" description="14 derniers jours — pages vues, fiches produits et prises de contact." className="xl:col-span-2">
          <ActivityChart data={data.daily} />
        </AdminCard>
        <AdminCard
          title="Demandes récentes"
          actions={
            <Link href="/admin/demandes" className="inline-flex items-center gap-1 text-xs text-stone hover:text-ink">
              Tout voir <ArrowUpRight className="size-3" />
            </Link>
          }
        >
          {data.recentRequests.length ? (
            <ul className="-my-3 divide-y divide-line">
              {data.recentRequests.map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/demandes?id=${r.id}`} className="flex items-start justify-between gap-3 py-3 hover:opacity-70">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{r.full_name}</p>
                      <p className="truncate text-xs text-stone">{r.product_name ? `${r.subject} · ${r.product_name}` : r.subject}</p>
                      <p className="mt-1 text-[0.6875rem] text-stone">{formatDateTime(r.created_at)}</p>
                    </div>
                    <StatusPill tone={STATUS[r.status].tone}>{STATUS[r.status].label}</StatusPill>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-stone">Aucune demande pour le moment.</p>
          )}
        </AdminCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <RankingCard title="Produits les plus consultés" icon={<Eye className="size-4" />} items={data.mostViewed} unit="vues" />
        <RankingCard title="Produits les plus demandés" icon={<MessageCircle className="size-4" />} items={data.mostContacted} unit="contacts" />
      </div>
    </>
  );
}

function RankingCard({
  title,
  icon,
  items,
  unit,
}: {
  title: string;
  icon: React.ReactNode;
  items: { id: string; name: string; reference: string; value: number; image: string | null }[];
  unit: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <AdminCard title={title} actions={<span className="text-stone">{icon}</span>}>
      {items.length ? (
        <ol className="space-y-4">
          {items.map((item, i) => (
            <li key={item.id}>
              <Link href={`/admin/produits/${item.id}`} className="flex items-center gap-4 hover:opacity-75">
                <span className="w-4 text-xs tabular-nums text-stone">{i + 1}</span>
                <span className="relative size-11 shrink-0 overflow-hidden bg-sand">
                  <SmartImage src={item.image} alt="" fill sizes="44px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{item.name}</span>
                  <span className="mt-1.5 block h-1 bg-sand">
                    <span className="block h-full bg-ink" style={{ width: `${(item.value / max) * 100}%` }} />
                  </span>
                </span>
                <span className="shrink-0 text-sm tabular-nums">
                  {item.value} <span className="text-xs text-stone">{unit}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState title="Pas encore de données" description="Les statistiques apparaîtront dès les premières visites." />
      )}
    </AdminCard>
  );
}
