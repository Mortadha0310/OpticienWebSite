"use client";

import * as React from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AdminCard({ title, description, actions, children, className }: { title?: string; description?: string; actions?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("border border-line bg-white", className)}>
      {title ? (
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line px-5 py-4 md:px-6">
          <div>
            <h2 className="text-[0.9375rem] font-semibold">{title}</h2>
            {description ? <p className="mt-1 text-sm text-stone">{description}</p> : null}
          </div>
          {actions}
        </header>
      ) : null}
      <div className="p-5 md:p-6">{children}</div>
    </section>
  );
}

/** Button that asks for confirmation before running a destructive action. */
export function ConfirmButton({
  onConfirm,
  title = "Confirmer la suppression",
  description = "Cette action est définitive.",
  confirmLabel = "Supprimer",
  children,
  ...props
}: Omit<ButtonProps, "onClick"> & {
  onConfirm: () => Promise<unknown> | unknown;
  title?: string;
  description?: string;
  confirmLabel?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  return (
    <>
      <Button type="button" {...props} onClick={() => setOpen(true)}>
        {children ?? <Trash2 />}
      </Button>
      <Dialog open={open} onOpenChange={(o) => !pending && setOpen(o)}>
        <DialogContent className="max-w-md">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
          <div className="mt-8 flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setOpen(false)} disabled={pending}>
              Annuler
            </Button>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={async () => {
                setPending(true);
                try {
                  await onConfirm();
                  setOpen(false);
                } finally {
                  setPending(false);
                }
              }}
            >
              {pending ? <Loader2 className="animate-spin" /> : null}
              {confirmLabel}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function StatusPill({ tone, children }: { tone: "green" | "amber" | "red" | "neutral" | "ink"; children: React.ReactNode }) {
  const tones = {
    green: "bg-success/10 text-success",
    amber: "bg-accent/15 text-[#7a6343]",
    red: "bg-danger/10 text-danger",
    neutral: "bg-sand text-stone",
    ink: "bg-ink text-paper",
  } as const;
  return <span className={cn("inline-flex items-center px-2 py-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.08em]", tones[tone])}>{children}</span>;
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 border border-dashed border-line bg-white px-6 py-16 text-center">
      <p className="font-display text-2xl">{title}</p>
      {description ? <p className="max-w-sm text-sm text-stone">{description}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:opacity-50",
        checked ? "bg-ink" : "bg-line",
      )}
    >
      <span className={cn("block size-4 rounded-full bg-white shadow transition-transform", checked ? "translate-x-[18px]" : "translate-x-0.5")} />
    </button>
  );
}
