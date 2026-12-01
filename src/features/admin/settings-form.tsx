"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm, type FieldValues, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/form-controls";
import { AdminCard, Toggle } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/image-field";
import { settingsSchema } from "@/lib/validation/admin";
import { locales } from "@/i18n/config";
import type { SiteSettings } from "@/types/models";
import { saveSettings } from "./actions/site";

const DEFAULT_THEME = { background: "#F1F2EE", surface: "#E2E6E1", text: "#121513", muted: "#56615B", accent: "#B98A3E", border: "#CFD6D1" };
const THEME_LABELS: Record<keyof typeof DEFAULT_THEME, string> = {
  background: "Fond principal",
  surface: "Fond secondaire",
  text: "Texte",
  muted: "Texte secondaire",
  accent: "Accent",
  border: "Bordures",
};
const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const form = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      store_name: settings.store_name,
      tagline: settings.tagline ?? "",
      logo_url: settings.logo_url ?? "",
      address: settings.address ?? "",
      city: settings.city ?? "",
      postal_code: settings.postal_code ?? "",
      country: settings.country ?? "",
      phone: settings.phone ?? "",
      whatsapp: settings.whatsapp ?? "",
      email: settings.email ?? "",
      opening_hours: settings.opening_hours.length ? settings.opening_hours : DAYS.map((day) => ({ day, hours: "" })),
      socials: {
        instagram: settings.socials.instagram ?? "",
        facebook: settings.socials.facebook ?? "",
        tiktok: settings.socials.tiktok ?? "",
        youtube: settings.socials.youtube ?? "",
        pinterest: settings.socials.pinterest ?? "",
      },
      google_maps_url: settings.google_maps_url ?? "",
      google_maps_embed_url: settings.google_maps_embed_url ?? "",
      currency: settings.currency,
      default_locale: (settings.default_locale === "ar" ? "ar" : "fr") as "fr" | "ar",
      theme: { ...DEFAULT_THEME, ...settings.theme },
      seo_title: settings.seo_title ?? "",
      seo_description: settings.seo_description ?? "",
      demo_notice: settings.demo_notice,
      about_content: {
        title: settings.about_content.title ?? "",
        intro: settings.about_content.intro ?? "",
        body: settings.about_content.body ?? "",
        image_url: settings.about_content.image_url ?? "",
        values: settings.about_content.values ?? [],
      },
    },
  });
  const { register, control, handleSubmit, formState, setError } = form;
  const f = form as unknown as UseFormReturn<FieldValues>;
  const hours = useFieldArray({ control, name: "opening_hours" });
  const values = useFieldArray({ control, name: "about_content.values" });

  const err = (path: string) => {
    let cur: unknown = formState.errors;
    for (const p of path.split(".")) cur = (cur as Record<string, unknown> | undefined)?.[p];
    return (cur as { message?: string } | undefined)?.message;
  };

  const onSubmit = handleSubmit(
    async (data) => {
      const res = await saveSettings(data);
      if (res.ok) {
        toast.success(res.message ?? "Enregistré.");
        router.refresh();
      } else {
        toast.error(res.error);
        for (const [k, message] of Object.entries(res.fieldErrors ?? {})) f.setError(k, { message });
      }
    },
    () => toast.error("Merci de corriger les champs signalés."),
  );
  void setError;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="sticky top-14 z-20 -mx-4 flex justify-end border-b border-line bg-[#f3f1ec]/95 px-4 py-3 backdrop-blur md:-mx-8 md:px-8 lg:top-0">
        <Button type="submit" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? <Loader2 className="animate-spin" /> : null} Enregistrer les paramètres
        </Button>
      </div>

      <AdminCard title="Identité de la boutique">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Nom de la boutique *" htmlFor="store_name" error={err("store_name")}>
            <Input id="store_name" {...register("store_name")} />
          </Field>
          <Field label="Signature / slogan" htmlFor="tagline" error={err("tagline")}>
            <Input id="tagline" {...register("tagline")} />
          </Field>
          <Controller
            control={control}
            name="logo_url"
            render={({ field }) => (
              <Field label="Logo (fond transparent conseillé)" error={err("logo_url")}>
                <ImageField value={field.value as string} onChange={field.onChange} folder="settings" aspect="aspect-[3/1]" contain label="Logo" />
              </Field>
            )}
          />
        </div>
      </AdminCard>

      <AdminCard title="Coordonnées" description="Affichées dans le pied de page, la page contact et utilisées pour les boutons WhatsApp / appel.">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Téléphone" htmlFor="phone" error={err("phone")}>
            <Input id="phone" type="tel" {...register("phone")} />
          </Field>
          <Field label="WhatsApp (format international)" htmlFor="whatsapp" error={err("whatsapp")} hint="Ex. +33 6 12 34 56 78 — sans ce numéro, les boutons WhatsApp sont masqués.">
            <Input id="whatsapp" type="tel" {...register("whatsapp")} />
          </Field>
          <Field label="E-mail" htmlFor="email" error={err("email")}>
            <Input id="email" type="email" {...register("email")} />
          </Field>
          <Field label="Adresse" htmlFor="address" error={err("address")}>
            <Input id="address" {...register("address")} />
          </Field>
          <Field label="Code postal" htmlFor="postal_code" error={err("postal_code")}>
            <Input id="postal_code" {...register("postal_code")} />
          </Field>
          <Field label="Ville" htmlFor="city" error={err("city")}>
            <Input id="city" {...register("city")} />
          </Field>
          <Field label="Pays" htmlFor="country" error={err("country")}>
            <Input id="country" {...register("country")} />
          </Field>
          <Field label="Lien Google Maps (itinéraire)" htmlFor="google_maps_url" error={err("google_maps_url")}>
            <Input id="google_maps_url" placeholder="https://maps.google.com/…" {...register("google_maps_url")} />
          </Field>
          <Field
            label="URL d’intégration Google Maps"
            htmlFor="google_maps_embed_url"
            error={err("google_maps_embed_url")}
            hint="Google Maps → Partager → Intégrer une carte → copier l’URL du src (https://www.google.com/maps/embed?…)."
            className="md:col-span-2"
          >
            <Input id="google_maps_embed_url" {...register("google_maps_embed_url")} />
          </Field>
        </div>
      </AdminCard>

      <AdminCard
        title="Horaires d’ouverture"
        actions={
          <Button type="button" variant="outline" size="sm" onClick={() => hours.append({ day: "", hours: "" })}>
            <Plus /> Ligne
          </Button>
        }
      >
        <ul className="space-y-2">
          {hours.fields.map((field, i) => (
            <li key={field.id} className="grid grid-cols-[1fr_2fr_auto] gap-2">
              <Input {...register(`opening_hours.${i}.day`)} placeholder="Jour" aria-label="Jour" />
              <Input {...register(`opening_hours.${i}.hours`)} placeholder="9h30 – 19h00 ou Fermé" aria-label="Horaires" />
              <Button type="button" variant="ghost" size="icon" onClick={() => hours.remove(i)} aria-label="Retirer">
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-stone">Les lignes sans horaires ne sont pas affichées.</p>
      </AdminCard>

      <AdminCard title="Réseaux sociaux">
        <div className="grid gap-5 md:grid-cols-2">
          {(["instagram", "facebook", "tiktok", "youtube", "pinterest"] as const).map((key) => (
            <Field key={key} label={key.charAt(0).toUpperCase() + key.slice(1)} htmlFor={`s-${key}`} error={err(`socials.${key}`)}>
              <Input id={`s-${key}`} placeholder="https://" {...register(`socials.${key}`)} />
            </Field>
          ))}
        </div>
      </AdminCard>

      <AdminCard title="Bandeau « démonstration »" description="À désactiver dès que les vrais produits, marques et photos sont saisis.">
        <Controller
          control={control}
          name="demo_notice"
          render={({ field }) => (
            <label className="flex items-center justify-between gap-4 text-sm">
              Afficher sur le site le bandeau « Catalogue de démonstration »
              <Toggle checked={!!field.value} onChange={field.onChange} label="Bandeau démonstration" />
            </label>
          )}
        />
      </AdminCard>

      <AdminCard title="Boutique & langue">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Devise (code ISO)" htmlFor="currency" error={err("currency")} hint="EUR, TND, MAD, CHF…">
            <Input id="currency" maxLength={3} className="uppercase" {...register("currency")} />
          </Field>
          <Field label="Langue par défaut" htmlFor="default_locale" hint="L’arabe (RTL) est préparé et sera activé dans une prochaine version.">
            <NativeSelect id="default_locale" {...register("default_locale")}>
              {Object.values(locales).map((l) => (
                <option key={l.code} value={l.code} disabled={!l.enabled}>
                  {l.label}
                  {l.enabled ? "" : " (bientôt)"}
                </option>
              ))}
            </NativeSelect>
          </Field>
        </div>
      </AdminCard>

      <AdminCard
        title="Couleurs du site"
        description="Personnalisez la palette. Conservez un bon contraste entre texte et fond."
        actions={
          <Button type="button" variant="ghost" size="sm" onClick={() => form.setValue("theme", DEFAULT_THEME, { shouldDirty: true })}>
            <RotateCcw /> Palette d’origine
          </Button>
        }
      >
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {(Object.keys(DEFAULT_THEME) as (keyof typeof DEFAULT_THEME)[]).map((key) => (
            <Controller
              key={key}
              control={control}
              name={`theme.${key}`}
              render={({ field }) => (
                <label className="flex items-center gap-3 border border-line p-3 text-sm">
                  <input
                    type="color"
                    value={(field.value as string) || DEFAULT_THEME[key]}
                    onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                    className="size-9 cursor-pointer border border-line bg-transparent"
                    aria-label={THEME_LABELS[key]}
                  />
                  <span>
                    <span className="block">{THEME_LABELS[key]}</span>
                    <span className="text-xs uppercase text-stone">{(field.value as string) || DEFAULT_THEME[key]}</span>
                  </span>
                </label>
              )}
            />
          ))}
        </div>
      </AdminCard>

      <AdminCard title="Référencement par défaut">
        <div className="grid gap-5">
          <Field label="Titre du site (SEO)" htmlFor="seo_title" error={err("seo_title")}>
            <Input id="seo_title" {...register("seo_title")} />
          </Field>
          <Field label="Description du site (SEO)" htmlFor="seo_description" error={err("seo_description")}>
            <Textarea id="seo_description" rows={3} {...register("seo_description")} />
          </Field>
        </div>
      </AdminCard>

      <AdminCard title="Page « À propos »">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Titre" htmlFor="about-title" error={err("about_content.title")}>
            <Input id="about-title" {...register("about_content.title")} />
          </Field>
          <Field label="Introduction" htmlFor="about-intro" error={err("about_content.intro")}>
            <Input id="about-intro" {...register("about_content.intro")} />
          </Field>
          <Field label="Texte" htmlFor="about-body" error={err("about_content.body")} className="md:col-span-2">
            <Textarea id="about-body" rows={6} {...register("about_content.body")} />
          </Field>
          <Controller
            control={control}
            name="about_content.image_url"
            render={({ field }) => (
              <Field label="Photo de la boutique / de l’équipe">
                <ImageField value={field.value as string} onChange={field.onChange} folder="settings" aspect="aspect-[4/5]" />
              </Field>
            )}
          />
          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="label-xs text-ink/80">Engagements (facultatif)</p>
              <Button type="button" variant="outline" size="sm" onClick={() => values.append({ title: "", body: "" })}>
                <Plus /> Ajouter
              </Button>
            </div>
            <ul className="space-y-3">
              {values.fields.map((field, i) => (
                <li key={field.id} className="grid gap-2 border border-line p-3">
                  <div className="flex gap-2">
                    <Input {...register(`about_content.values.${i}.title`)} placeholder="Titre" aria-label="Titre" />
                    <Button type="button" variant="ghost" size="icon" onClick={() => values.remove(i)} aria-label="Retirer">
                      <Trash2 />
                    </Button>
                  </div>
                  <Textarea rows={2} {...register(`about_content.values.${i}.body`)} placeholder="Description" aria-label="Description" className="min-h-0" />
                </li>
              ))}
            </ul>
            {!values.fields.length ? <p className="text-xs text-stone">Sans engagements, les services de l’accueil sont affichés.</p> : null}
          </div>
        </div>
      </AdminCard>
    </form>
  );
}
