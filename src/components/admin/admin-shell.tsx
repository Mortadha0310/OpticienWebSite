"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import {
  ExternalLink,
  Home,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  Shapes,
  Tags,
} from "lucide-react";
import { SheetContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { signOut } from "@/features/admin/actions/auth";

const NAV = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/admin/produits", label: "Produits", icon: Package },
  { href: "/admin/categories", label: "Catégories", icon: Shapes },
  { href: "/admin/marques", label: "Marques", icon: Tags },
  { href: "/admin/collections", label: "Collections", icon: Layers },
  { href: "/admin/accueil", label: "Page d’accueil", icon: Home },
  { href: "/admin/demandes", label: "Demandes", icon: Inbox, badge: "requests" as const },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings },
];

export function AdminShell({
  storeName,
  email,
  newRequests,
  children,
}: {
  storeName: string;
  email: string;
  newRequests: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  const nav = (
    <nav aria-label="Administration" className="flex flex-1 flex-col gap-1 p-3">
      {NAV.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 text-sm transition-colors",
              active ? "bg-ink text-paper" : "text-ink/75 hover:bg-sand hover:text-ink",
            )}
          >
            <Icon className="size-4" strokeWidth={1.5} />
            <span className="flex-1">{item.label}</span>
            {item.badge === "requests" && newRequests > 0 ? (
              <span className={cn("min-w-5 px-1.5 text-center text-[0.6875rem] font-semibold", active ? "bg-paper text-ink" : "bg-accent text-white")}>
                {newRequests}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="border-t border-line p-3">
      <Link href="/" target="_blank" className="flex items-center gap-3 px-3 py-2.5 text-sm text-ink/75 hover:bg-sand">
        <ExternalLink className="size-4" strokeWidth={1.5} /> Voir le site
      </Link>
      <form action={signOut}>
        <button type="submit" className="flex w-full items-center gap-3 px-3 py-2.5 text-start text-sm text-ink/75 hover:bg-sand">
          <LogOut className="size-4" strokeWidth={1.5} /> Déconnexion
        </button>
      </form>
      <p className="truncate px-3 pt-2 text-xs text-stone" title={email}>
        {email}
      </p>
    </div>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-e border-line bg-white lg:flex">
        <Link href="/admin" className="flex h-16 items-center border-b border-line px-6 font-display text-2xl">
          {storeName}
        </Link>
        {nav}
        {footer}
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center" aria-label="Menu">
            <Menu className="size-5" strokeWidth={1.4} />
          </button>
          <span className="font-display text-xl">{storeName}</span>
          <span className="size-10" />
        </header>
        <main className="mx-auto w-full max-w-[1400px] px-4 py-8 md:px-8 md:py-10">{children}</main>
      </div>

      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <SheetContent title="Administration" side="left">
          <div className="flex flex-1 flex-col overflow-y-auto">
            {nav}
            {footer}
          </div>
        </SheetContent>
      </DialogPrimitive.Root>
    </div>
  );
}
