"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogPortal = DialogPrimitive.Portal;

export function DialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      className={cn(
        "fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] data-[state=open]:animate-[fade-in_300ms_ease-out] data-[state=closed]:animate-[fade-out_200ms_ease-in]",
        className,
      )}
      {...props}
    />
  );
}

export function DialogContent({
  className,
  children,
  hideClose,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & { hideClose?: boolean }) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        className={cn(
          "fixed start-1/2 top-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto bg-paper p-6 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.35)] outline-none sm:p-8 rtl:translate-x-1/2 data-[state=open]:animate-[dialog-in_450ms_var(--ease-out-expo)] data-[state=closed]:animate-[fade-out_180ms_ease-in]",
          className,
        )}
        {...props}
      >
        {children}
        {!hideClose && (
          <DialogPrimitive.Close
            className="absolute end-4 top-4 grid size-9 place-items-center text-ink/70 transition-colors hover:bg-sand hover:text-ink"
            aria-label="Fermer"
          >
            <X className="size-4" />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

export function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={cn("display-sm", className)} {...props} />;
}

export function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description className={cn("mt-2 text-sm text-stone", className)} {...props} />;
}

/** Side panel built on the Dialog primitive (mobile menu, filters, admin forms). */
export function SheetContent({
  className,
  children,
  side = "right",
  title,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & { side?: "left" | "right" | "bottom"; title: string }) {
  const sideClass =
    side === "left"
      ? "inset-y-0 start-0 h-dvh w-[min(92vw,420px)] data-[state=open]:animate-[sheet-in-left_550ms_var(--ease-out-expo)] data-[state=closed]:animate-[sheet-out-left_250ms_ease-in]"
      : side === "bottom"
        ? "inset-x-0 bottom-0 max-h-[88dvh] w-full data-[state=open]:animate-[sheet-in-bottom_500ms_var(--ease-out-expo)] data-[state=closed]:animate-[sheet-out-bottom_250ms_ease-in]"
        : "inset-y-0 end-0 h-dvh w-[min(94vw,480px)] data-[state=open]:animate-[sheet-in-right_550ms_var(--ease-out-expo)] data-[state=closed]:animate-[sheet-out-right_250ms_ease-in]";
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        className={cn("fixed z-50 flex flex-col bg-paper shadow-2xl outline-none", sideClass, className)}
        {...props}
      >
        <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-line px-6">
          <DialogPrimitive.Title className="eyebrow">{title}</DialogPrimitive.Title>
          <DialogPrimitive.Close
            className="grid size-10 place-items-center text-ink transition-colors hover:bg-sand"
            aria-label="Fermer"
          >
            <X className="size-5" strokeWidth={1.5} />
          </DialogPrimitive.Close>
        </div>
        <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>
        {children}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}
