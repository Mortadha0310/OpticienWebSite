"use client";

import * as React from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { submitContactRequest } from "@/features/contact/actions";
import { cn } from "@/lib/utils";

/**
 * One-row booking ticket: name + phone → a contact request with the subject
 * "Prise de rendez-vous". Same server action, validation and anti-spam as the
 * full contact form.
 */
export function BookingTicket({ className }: { className?: string }) {
  const [state, setState] = React.useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = React.useState<{ fullName?: string; phone?: string }>({});
  const startedAt = React.useRef(0);
  React.useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("sending");
    setErrors({});
    const res = await submitContactRequest({
      fullName: String(fd.get("fullName") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: "",
      subject: "Prise de rendez-vous",
      message: "Demande d’essai en boutique envoyée depuis la page d’accueil.",
      productId: "",
      website: String(fd.get("website") ?? ""),
      startedAt: startedAt.current,
    });
    if (res.ok) {
      setState("sent");
      return;
    }
    setState("idle");
    setErrors({ fullName: res.fieldErrors?.fullName, phone: res.fieldErrors?.phone });
    if (!res.fieldErrors?.fullName && !res.fieldErrors?.phone) toast.error(res.error);
  };

  if (state === "sent") {
    return (
      <div role="status" className={cn("flex items-start gap-4 bg-paper p-5 text-ink", className)}>
        <span className="grid size-9 shrink-0 place-items-center bg-success text-white">
          <Check className="size-5" strokeWidth={2.25} />
        </span>
        <p className="text-[0.9375rem] leading-snug">
          <strong className="font-semibold">Demande reçue.</strong> Un opticien vous rappelle pour fixer l’heure de votre essai.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Réserver un essai en boutique" className={cn("relative bg-paper p-1.5 text-ink", className)}>
      <div className="grid gap-1.5 sm:grid-cols-[1fr_1fr_auto]">
        <TicketField name="fullName" label="Votre nom" autoComplete="name" error={errors.fullName} />
        <TicketField name="phone" label="Téléphone" type="tel" inputMode="tel" autoComplete="tel" error={errors.phone} />
        <button
          type="submit"
          disabled={state === "sending"}
          className="inline-flex h-14 items-center justify-center gap-2 bg-accent px-6 text-[0.9375rem] font-semibold text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.18)] transition-colors hover:bg-[#c99a4c] disabled:opacity-60"
        >
          {state === "sending" ? <Loader2 className="size-4 animate-spin" /> : null}
          Réserver un essai
          {state === "sending" ? null : <ArrowRight className="size-4" strokeWidth={2} />}
        </button>
      </div>
      <div aria-hidden className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="ticket-website">Site web</label>
        <input id="ticket-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
    </form>
  );
}

function TicketField({
  name,
  label,
  error,
  ...props
}: React.ComponentProps<"input"> & { name: string; label: string; error?: string }) {
  const id = `ticket-${name}`;
  return (
    <div className="relative">
      <label
        htmlFor={id}
        className="pointer-events-none absolute start-3.5 top-2 text-[0.75rem] font-medium text-stone"
      >
        {label}
      </label>
      <input
        id={id}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className="h-14 w-full border border-line bg-white px-3.5 pb-1.5 pt-6 text-[0.9375rem] text-ink outline-none transition-colors focus:border-ink aria-invalid:border-danger"
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 px-1 text-[0.8125rem] text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
