"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, ChevronDown, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, NativeSelect, Textarea } from "@/components/ui/form-controls";
import { ImageField } from "@/components/admin/image-field";
import { StatusPill, Toggle } from "@/components/admin/ui";
import { cn } from "@/lib/utils";
import type { HomepageSection, HomepageKey } from "@/lib/validation/homepage";
import type { Collection } from "@/types/models";
import type { ProductOption } from "@/lib/admin/queries";
import { ProductPicker } from "./taxonomy-managers";
import { saveHomepageSection } from "./actions/site";

type FieldDef = { name: string; label: string; type: "text" | "textarea" | "image" | "link"; hint?: string; wide?: boolean };

const FIELDS: Record<HomepageKey, FieldDef[]> = {
  hero: [
    { name: "eyebrow", label: "Sur-titre", type: "text" },
    { name: "title", label: "Titre", type: "textarea", hint: "Un retour à la ligne crée une nouvelle ligne (la 2ᵉ ligne est en italique)." },
    { name: "subtitle", label: "Sous-titre", type: "textarea", wide: true },
    { name: "primary_cta_label", label: "Bouton principal — texte", type: "text" },
    { name: "primary_cta_href", label: "Bouton principal — lien", type: "link" },
    { name: "secondary_cta_label", label: "Bouton secondaire — texte", type: "text" },
    { name: "secondary_cta_href", label: "Bouton secondaire — lien", type: "link" },
    { name: "image_url", label: "Image principale (plein écran)", type: "image" },
    { name: "secondary_image_url", label: "Image secondaire (encart, desktop)", type: "image" },
  ],
  featured_collections: [
    { name: "eyebrow", label: "Sur-titre", type: "text" },
    { name: "title", label: "Titre", type: "text" },
  ],
  bestsellers: [
    { name: "eyebrow", label: "Sur-titre", type: "text" },
    { name: "title", label: "Titre", type: "text" },
  ],
  editorial: [
    { name: "eyebrow", label: "Sur-titre", type: "text" },
    { name: "title", label: "Titre", type: "textarea" },
    { name: "body", label: "Texte", type: "textarea", wide: true },
    { name: "cta_label", label: "Bouton — texte (facultatif)", type: "text" },
    { name: "cta_href", label: "Bouton — lien", type: "link" },
    { name: "image_url", label: "Image", type: "image" },
  ],
  brands: [
    { name: "eyebrow", label: "Sur-titre", type: "text" },
    { name: "title", label: "Titre", type: "text", hint: "Les marques affichées sont celles marquées « Afficher sur l’accueil »." },
  ],
  promo: [
    { name: "eyebrow", label: "Sur-titre", type: "text" },
    { name: "title", label: "Titre", type: "textarea" },
    { name: "body", label: "Texte", type: "textarea", wide: true },
    { name: "cta_label", label: "Bouton — texte", type: "text" },
    { name: "cta_href", label: "Bouton — lien", type: "link" },
    { name: "image_url", label: "Image de fond", type: "image" },
  ],
  services: [
    { name: "eyebrow", label: "Sur-titre", type: "text" },
    { name: "title", label: "Titre", type: "text" },
  ],
  social: [
    { name: "eyebrow", label: "Sur-titre", type: "text" },
    { name: "title", label: "Titre", type: "text" },
    { name: "handle", label: "Libellé du lien (ex. @votreboutique)", type: "text", hint: "Le lien Instagram se règle dans Paramètres." },
  ],
};

type Content = Record<string, unknown>;

export function HomepageEditor({
  sections,
  collections,
  products,
}: {
  sections: HomepageSection[];
  collections: Collection[];
  products: ProductOption[];
}) {
  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <SectionCard key={section.id} section={section} collections={collections} products={products} />
      ))}
    </div>
  );
}

function SectionCard({ section, collections, products }: { section: HomepageSection; collections: Collection[]; products: ProductOption[] }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(section.key === "hero");
  const [content, setContent] = React.useState<Content>(section.content as unknown as Content);
  const [active, setActive] = React.useState(section.is_active);
  const [order, setOrder] = React.useState(section.sort_order);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [saving, setSaving] = React.useState(false);
  const set = (name: string, value: unknown) => setContent((c) => ({ ...c, [name]: value }));

  const save = async () => {
    setSaving(true);
    setErrors({});
    const res = await saveHomepageSection(section.key, { content, is_active: active, sort_order: Number(order) || 0 });
    setSaving(false);
    if (res.ok) {
      toast.success(res.message ?? "Enregistré.");
      router.refresh();
    } else {
      toast.error(res.error);
      setErrors(res.fieldErrors ?? {});
    }
  };

  return (
    <section className="border border-line bg-white">
      <header className="flex flex-wrap items-center gap-4 px-5 py-4">
        <button type="button" onClick={() => setOpen(!open)} className="flex flex-1 items-center gap-3 text-start" aria-expanded={open}>
          <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
          <span className="font-medium">{section.label}</span>
          <StatusPill tone={active ? "green" : "neutral"}>{active ? "Visible" : "Masquée"}</StatusPill>
        </button>
        <label className="flex items-center gap-2 text-xs text-stone">
          Ordre
          <Input type="number" value={order} onChange={(e) => setOrder(Number(e.target.value))} className="h-8 w-20 text-sm" aria-label={`Ordre de ${section.label}`} />
        </label>
        <label className="flex items-center gap-2 text-xs text-stone">
          Visible
          <Toggle checked={active} onChange={setActive} label={`Afficher ${section.label}`} />
        </label>
        <Button size="sm" onClick={save} disabled={saving}>
          {saving ? <Loader2 className="animate-spin" /> : null} Enregistrer
        </Button>
      </header>
      {open ? (
        <div className="border-t border-line p-5 md:p-6">
          <div className="grid gap-5 md:grid-cols-2">
            {FIELDS[section.key].map((field) => (
              <FieldEditor key={field.name} def={field} value={content[field.name]} onChange={(v) => set(field.name, v)} error={errors[field.name]} folder="homepage" />
            ))}
          </div>

          {section.key === "featured_collections" ? (
            <CollectionsSelector
              collections={collections}
              value={((content.items as { collection_id: string }[]) ?? []).map((i) => i.collection_id)}
              onChange={(ids) => set("items", ids.map((id) => ({ collection_id: id })))}
            />
          ) : null}

          {section.key === "bestsellers" ? (
            <div className="mt-6 grid gap-5">
              <Field label="Produits affichés" htmlFor={`${section.id}-mode`}>
                <NativeSelect id={`${section.id}-mode`} value={String(content.mode ?? "bestsellers")} onChange={(e) => set("mode", e.target.value)}>
                  <option value="bestsellers">Produits marqués « Best-seller »</option>
                  <option value="featured">Produits « Mis en avant »</option>
                  <option value="new">Nouveautés</option>
                  <option value="manual">Sélection manuelle</option>
                </NativeSelect>
              </Field>
              {content.mode === "manual" ? (
                <ProductPicker
                  label="Produits sélectionnés (dans l’ordre)"
                  products={products}
                  value={(content.product_ids as string[]) ?? []}
                  onChange={(ids) => set("product_ids", ids)}
                />
              ) : null}
            </div>
          ) : null}

          {section.key === "services" ? (
            <ListEditor
              label="Services"
              items={(content.items as { title: string; body: string }[]) ?? []}
              onChange={(items) => set("items", items)}
              empty={{ title: "", body: "" }}
              max={8}
              render={(item, update) => (
                <div className="grid gap-3 md:grid-cols-[1fr_2fr]">
                  <Input value={item.title} onChange={(e) => update({ ...item, title: e.target.value })} placeholder="Titre" aria-label="Titre du service" />
                  <Textarea rows={2} value={item.body} onChange={(e) => update({ ...item, body: e.target.value })} placeholder="Description" aria-label="Description du service" className="min-h-0" />
                </div>
              )}
            />
          ) : null}

          {section.key === "social" ? (
            <ListEditor
              label="Images de la galerie (6 recommandées)"
              items={(content.images as { url: string; alt: string; href: string }[]) ?? []}
              onChange={(items) => set("images", items)}
              empty={{ url: "", alt: "", href: "" }}
              max={12}
              render={(item, update) => (
                <div className="grid gap-3 md:grid-cols-[200px_1fr]">
                  <ImageField value={item.url} onChange={(url) => update({ ...item, url: url ?? "" })} folder="homepage" aspect="aspect-square" />
                  <div className="grid content-start gap-3">
                    <Input value={item.alt} onChange={(e) => update({ ...item, alt: e.target.value })} placeholder="Description de l’image" aria-label="Description de l’image" />
                    <Input value={item.href} onChange={(e) => update({ ...item, href: e.target.value })} placeholder="Lien de la publication (facultatif)" aria-label="Lien de la publication" />
                  </div>
                </div>
              )}
            />
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function FieldEditor({ def, value, onChange, error, folder }: { def: FieldDef; value: unknown; onChange: (v: unknown) => void; error?: string; folder: "homepage" }) {
  const id = React.useId();
  const v = typeof value === "string" ? value : "";
  if (def.type === "image") {
    return (
      <Field label={def.label} error={error} hint={def.hint}>
        <ImageField value={v} onChange={(url) => onChange(url ?? "")} folder={folder} aspect="aspect-[16/9]" label={def.label} />
      </Field>
    );
  }
  return (
    <Field label={def.label} htmlFor={id} error={error} hint={def.hint ?? (def.type === "link" ? "Lien interne (/boutique) ou externe (https://…)." : undefined)} className={def.wide ? "md:col-span-2" : undefined}>
      {def.type === "textarea" ? (
        <Textarea id={id} rows={3} value={v} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} />
      ) : (
        <Input id={id} value={v} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} />
      )}
    </Field>
  );
}

function CollectionsSelector({ collections, value, onChange }: { collections: Collection[]; value: string[]; onChange: (ids: string[]) => void }) {
  const move = (i: number, dir: -1 | 1) => {
    const next = [...value];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j]!, next[i]!];
    onChange(next);
  };
  return (
    <div className="mt-6">
      <p className="label-xs text-ink/80">Collections affichées</p>
      <p className="mt-1 text-xs text-stone">Sans sélection, les collections « mises en avant » sont utilisées.</p>
      <ul className="mt-3 divide-y divide-line border border-line">
        {[...value.map((id) => collections.find((c) => c.id === id)).filter((c): c is Collection => !!c), ...collections.filter((c) => !value.includes(c.id))].map((c) => {
          const index = value.indexOf(c.id);
          return (
            <li key={c.id} className="flex items-center gap-3 px-3 py-2 text-sm">
              <Checkbox checked={index >= 0} onCheckedChange={(v) => onChange(v ? [...value, c.id] : value.filter((x) => x !== c.id))} aria-label={c.name} />
              <span className="flex-1">{c.name}</span>
              {index >= 0 ? (
                <span className="flex gap-1">
                  <Button type="button" variant="ghost" size="icon-sm" onClick={() => move(index, -1)} aria-label="Monter">
                    <ArrowUp />
                  </Button>
                  <Button type="button" variant="ghost" size="icon-sm" onClick={() => move(index, 1)} aria-label="Descendre">
                    <ArrowDown />
                  </Button>
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ListEditor<T>({
  label,
  items,
  onChange,
  empty,
  max,
  render,
}: {
  label: string;
  items: T[];
  onChange: (items: T[]) => void;
  empty: T;
  max: number;
  render: (item: T, update: (item: T) => void) => React.ReactNode;
}) {
  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <p className="label-xs text-ink/80">{label}</p>
        {items.length < max ? (
          <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, empty])}>
            <Plus /> Ajouter
          </Button>
        ) : null}
      </div>
      <ul className="mt-3 space-y-3">
        {items.map((item, i) => (
          <li key={i} className="flex gap-3 border border-line p-3">
            <div className="flex-1">{render(item, (updated) => onChange(items.map((x, j) => (j === i ? updated : x))))}</div>
            <div className="flex flex-col gap-1">
              <Button type="button" variant="ghost" size="icon-sm" disabled={i === 0} onClick={() => onChange(swap(items, i, i - 1))} aria-label="Monter">
                <ArrowUp />
              </Button>
              <Button type="button" variant="ghost" size="icon-sm" disabled={i === items.length - 1} onClick={() => onChange(swap(items, i, i + 1))} aria-label="Descendre">
                <ArrowDown />
              </Button>
              <Button type="button" variant="ghost" size="icon-sm" onClick={() => onChange(items.filter((_, j) => j !== i))} aria-label="Supprimer">
                <Trash2 />
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function swap<T>(arr: T[], a: number, b: number) {
  const next = [...arr];
  [next[a], next[b]] = [next[b]!, next[a]!];
  return next;
}
