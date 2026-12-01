"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import { toast } from "sonner";
import { Loader2, Mail, Phone } from "lucide-react";
import { SheetContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form-controls";
import { ConfirmButton, StatusPill } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/icons/social";
import { cn, formatDateTime, telHref, whatsappHref } from "@/lib/utils";
import type { ContactRequest, RequestStatus } from "@/types/models";
import { deleteRequest, updateRequestNotes, updateRequestStatus } from "./actions/site";

const STATUS: Record<RequestStatus, { label: string; tone: "amber" | "neutral" | "green" }> = {
  new: { label: "Nouvelle", tone: "amber" },
  contacted: { label: "Contactée", tone: "neutral" },
  completed: { label: "Traitée", tone: "green" },
};

export function RequestsTable({ rows, openId }: { rows: ContactRequest[]; openId: string | null }) {
  const router = useRouter();
  const [selectedId, setSelectedId] = React.useState<string | null>(openId);
  const [optimistic, setOptimistic] = React.useOptimistic(rows, (state, patch: { id: string; status: RequestStatus }) =>
    state.map((r) => (r.id === patch.id ? { ...r, status: patch.status } : r)),
  );
  const [, startTransition] = React.useTransition();
  const selected = optimistic.find((r) => r.id === selectedId) ?? null;

  const changeStatus = (id: string, status: RequestStatus) =>
    startTransition(async () => {
      setOptimistic({ id, status });
      const res = await updateRequestStatus(id, status);
      if (res.ok) toast.success(`Demande marquée « ${STATUS[status].label} ».`);
      else toast.error(res.error);
      router.refresh();
    });

  return (
    <>
      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="border-b border-line bg-paper text-[0.6875rem] uppercase tracking-[0.1em] text-stone">
            <tr>
              <th className="px-4 py-3 text-start font-semibold">Date</th>
              <th className="px-4 py-3 text-start font-semibold">Client</th>
              <th className="px-4 py-3 text-start font-semibold">Objet</th>
              <th className="px-4 py-3 text-start font-semibold">Produit</th>
              <th className="px-4 py-3 text-start font-semibold">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {optimistic.map((r) => (
              <tr
                key={r.id}
                tabIndex={0}
                onClick={() => setSelectedId(r.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelectedId(r.id)}
                className={cn("cursor-pointer hover:bg-paper/70 focus-visible:bg-paper", r.status === "new" && "font-medium")}
              >
                <td className="whitespace-nowrap px-4 py-3 text-stone">{formatDateTime(r.created_at)}</td>
                <td className="px-4 py-3">
                  <p>{r.full_name}</p>
                  <p className="text-xs font-normal text-stone">{r.phone}</p>
                </td>
                <td className="max-w-xs px-4 py-3">
                  <p className="truncate">{r.subject}</p>
                  <p className="truncate text-xs font-normal text-stone">{r.message}</p>
                </td>
                <td className="px-4 py-3 font-normal text-stone">{r.product_name ? `${r.product_name} (${r.product_ref})` : "—"}</td>
                <td className="px-4 py-3">
                  <StatusPill tone={STATUS[r.status].tone}>{STATUS[r.status].label}</StatusPill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <DialogPrimitive.Root open={!!selected} onOpenChange={(o) => !o && setSelectedId(null)}>
        {selected ? (
          <SheetContent title="Demande de contact" side="right">
            <RequestDetail
              key={selected.id}
              request={selected}
              onStatus={(s) => changeStatus(selected.id, s)}
              onDeleted={() => {
                setSelectedId(null);
                router.refresh();
              }}
            />
          </SheetContent>
        ) : null}
      </DialogPrimitive.Root>
    </>
  );
}

function RequestDetail({ request, onStatus, onDeleted }: { request: ContactRequest; onStatus: (s: RequestStatus) => void; onDeleted: () => void }) {
  const [notes, setNotes] = React.useState(request.admin_notes ?? "");
  const [saving, setSaving] = React.useState(false);
  const tel = telHref(request.phone);
  const wa = whatsappHref(request.phone, `Bonjour ${request.full_name}, `);

  return (
    <div className="flex-1 space-y-8 overflow-y-auto p-6">
      <div>
        <p className="text-xs text-stone">Reçue le {formatDateTime(request.created_at)}</p>
        <h3 className="mt-2 font-display text-3xl leading-tight">{request.full_name}</h3>
        <div className="mt-4 flex flex-wrap gap-2">
          {tel ? (
            <Button asChild variant="outline" size="sm">
              <a href={tel}>
                <Phone /> {request.phone}
              </a>
            </Button>
          ) : null}
          {wa ? (
            <Button asChild variant="outline" size="sm">
              <a href={wa} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon /> WhatsApp
              </a>
            </Button>
          ) : null}
          {request.email ? (
            <Button asChild variant="outline" size="sm">
              <a href={`mailto:${request.email}?subject=${encodeURIComponent(`Re: ${request.subject}`)}`}>
                <Mail /> {request.email}
              </a>
            </Button>
          ) : null}
        </div>
      </div>

      <div>
        <p className="label-xs text-stone">Statut</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(Object.keys(STATUS) as RequestStatus[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onStatus(s)}
              aria-pressed={request.status === s}
              className={cn("border px-3 py-2 text-xs font-semibold uppercase tracking-wide", request.status === s ? "border-ink bg-ink text-paper" : "border-line hover:border-ink")}
            >
              {STATUS[s].label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-stone">
          {request.contacted_at ? `Contactée le ${formatDateTime(request.contacted_at)}. ` : ""}
          {request.completed_at ? `Traitée le ${formatDateTime(request.completed_at)}.` : ""}
        </p>
      </div>

      <dl className="space-y-5 text-sm">
        <div>
          <dt className="label-xs text-stone">Objet</dt>
          <dd className="mt-1">{request.subject}</dd>
        </div>
        {request.product_name ? (
          <div>
            <dt className="label-xs text-stone">Produit</dt>
            <dd className="mt-1">
              {request.product_name} — réf. {request.product_ref}
            </dd>
          </div>
        ) : null}
        <div>
          <dt className="label-xs text-stone">Message</dt>
          <dd className="mt-1 whitespace-pre-line leading-relaxed">{request.message}</dd>
        </div>
        <div>
          <dt className="label-xs text-stone">Origine</dt>
          <dd className="mt-1">{request.source === "product_page" ? "Fiche produit" : "Page contact"}</dd>
        </div>
      </dl>

      <div>
        <label htmlFor="notes" className="label-xs text-stone">
          Notes internes
        </label>
        <Textarea id="notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-2" maxLength={4000} />
        <Button
          size="sm"
          variant="outline"
          className="mt-2"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            const res = await updateRequestNotes(request.id, notes);
            setSaving(false);
            if (res.ok) toast.success(res.message ?? "Enregistré.");
            else toast.error(res.error);
          }}
        >
          {saving ? <Loader2 className="animate-spin" /> : null} Enregistrer la note
        </Button>
      </div>

      <div className="border-t border-line pt-6">
        <ConfirmButton
          variant="ghost"
          className="text-danger"
          title="Supprimer cette demande ?"
          description="La demande et ses notes seront définitivement supprimées."
          onConfirm={async () => {
            const res = await deleteRequest(request.id);
            if (res.ok) {
              toast.success(res.message ?? "Supprimée.");
              onDeleted();
            } else toast.error(res.error);
          }}
        >
          Supprimer la demande
        </ConfirmButton>
      </div>
    </div>
  );
}
