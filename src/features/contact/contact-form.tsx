"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/form-controls";
import { EASE } from "@/components/site/motion";
import { contactSchema, CONTACT_SUBJECTS, type ContactInput, type ContactValues } from "@/lib/validation/contact";
import { t } from "@/i18n";
import { submitContactRequest } from "./actions";

export interface ContactProductOption {
  id: string;
  name: string;
  reference: string;
}

export function ContactForm({
  product,
  defaultSubject,
  compact = false,
  onSuccess,
}: {
  product?: ContactProductOption | null;
  defaultSubject?: string;
  compact?: boolean;
  onSuccess?: () => void;
}) {
  const [sent, setSent] = React.useState(false);
  const form = useForm<ContactInput, unknown, ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      subject: defaultSubject ?? (product ? CONTACT_SUBJECTS[0] : ""),
      message: product ? `Bonjour, je souhaiterais des informations sur « ${product.name} » (réf. ${product.reference}).` : "",
      productId: product?.id ?? "",
      website: "",
      startedAt: 0,
    },
  });
  const { register, handleSubmit, formState, setError, reset, setValue } = form;
  const errors = formState.errors;

  React.useEffect(() => {
    setValue("startedAt", Date.now());
  }, [setValue]);

  const onSubmit = handleSubmit(async (values) => {
    const result = await submitContactRequest(values);
    if (result.ok) {
      setSent(true);
      toast.success(t.contact.success);
      reset({ ...values, message: "" });
      onSuccess?.();
      return;
    }
    if (result.fieldErrors) {
      for (const [key, message] of Object.entries(result.fieldErrors)) {
        if (message) setError(key as keyof ContactInput, { message });
      }
    }
    toast.error(result.error);
  });

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="flex flex-col items-start gap-5 border border-line bg-white p-8"
        role="status"
      >
        <span className="grid size-12 place-items-center rounded-full bg-ink text-white">
          <Check className="size-5" />
        </span>
        <p className="display-sm">Demande envoyée</p>
        <p className="text-stone">{t.contact.success}</p>
        <Button variant="link" onClick={() => setSent(false)}>
          Envoyer une autre demande
        </Button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6" aria-label="Formulaire de contact">
      <div className={compact ? "grid gap-6" : "grid gap-6 sm:grid-cols-2"}>
        <Field label={t.contact.fullName} htmlFor="fullName" error={errors.fullName?.message}>
          <Input id="fullName" autoComplete="name" aria-invalid={!!errors.fullName} {...register("fullName")} />
        </Field>
        <Field label={t.contact.phone} htmlFor="phone" error={errors.phone?.message}>
          <Input id="phone" type="tel" inputMode="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register("phone")} />
        </Field>
      </div>
      <div className={compact ? "grid gap-6" : "grid gap-6 sm:grid-cols-2"}>
        <Field label={t.contact.email} htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field label={t.contact.subject} htmlFor="subject" error={errors.subject?.message}>
          <NativeSelect id="subject" aria-invalid={!!errors.subject} {...register("subject")}>
            <option value="" disabled>
              Choisir…
            </option>
            {CONTACT_SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </NativeSelect>
        </Field>
      </div>
      {product ? (
        <div className="flex items-center justify-between border border-line bg-white px-4 py-3 text-sm">
          <span className="label-xs text-stone">{t.contact.product}</span>
          <span>
            {product.name} <span className="text-stone">— {product.reference}</span>
          </span>
        </div>
      ) : null}
      <Field label={t.contact.message} htmlFor="message" error={errors.message?.message}>
        <Textarea id="message" rows={compact ? 4 : 6} aria-invalid={!!errors.message} {...register("message")} />
      </Field>

      {/* Honeypot — hidden from humans and assistive technologies */}
      <div aria-hidden className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Site web</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>
      <input type="hidden" {...register("productId")} />
      <input type="hidden" {...register("startedAt")} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-xs leading-relaxed text-stone">
          Vos données servent uniquement à répondre à votre demande. Voir notre{" "}
          <a href="/confidentialite" className="underline underline-offset-2">
            politique de confidentialité
          </a>
          .
        </p>
        <Button type="submit" size="lg" disabled={formState.isSubmitting} className="shrink-0">
          {formState.isSubmitting ? (
            <>
              <Loader2 className="animate-spin" /> {t.contact.sending}
            </>
          ) : (
            t.contact.submit
          )}
        </Button>
      </div>
    </form>
  );
}
