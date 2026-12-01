"use client";

import * as React from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SmartImage } from "@/components/ui/smart-image";
import { Input } from "@/components/ui/form-controls";
import { cn } from "@/lib/utils";
import { ACCEPT_ATTR, uploadImage, type UploadFolder } from "./upload";

/** Single image picker: upload to Supabase Storage or paste an image URL. */
export function ImageField({
  value,
  onChange,
  folder,
  aspect = "aspect-[4/3]",
  contain = false,
  label = "Image",
}: {
  value: string | null | undefined;
  onChange: (url: string | null) => void;
  folder: UploadFolder;
  aspect?: string;
  contain?: boolean;
  label?: string;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [busy, setBusy] = React.useState(false);
  const [dragOver, setDragOver] = React.useState(false);

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const uploaded = await uploadImage(file, folder);
      onChange(uploaded.url);
      toast.success("Image envoyée.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Échec de l’envoi.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div
        className={cn(
          "group relative overflow-hidden border border-dashed bg-white transition-colors",
          aspect,
          dragOver ? "border-ink bg-sand" : "border-line",
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void handleFiles(e.dataTransfer.files);
        }}
      >
        {value ? (
          <>
            <SmartImage src={value} alt={label} fill sizes="400px" className={contain ? "object-contain p-4" : "object-cover"} />
            <div className="absolute inset-x-0 bottom-0 flex justify-end gap-2 bg-gradient-to-t from-black/50 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
              <button type="button" onClick={() => inputRef.current?.click()} className="bg-white px-3 py-1.5 text-xs font-medium">
                Remplacer
              </button>
              <button type="button" onClick={() => onChange(null)} className="grid size-7 place-items-center bg-white text-danger" aria-label="Retirer l’image">
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-stone hover:text-ink"
          >
            <ImagePlus className="size-6" strokeWidth={1.3} />
            Glisser une image ou cliquer
          </button>
        )}
        {busy ? (
          <div className="absolute inset-0 grid place-items-center bg-white/70">
            <Loader2 className="size-6 animate-spin" />
          </div>
        ) : null}
        <input ref={inputRef} type="file" accept={ACCEPT_ATTR} className="hidden" onChange={(e) => void handleFiles(e.target.files)} />
      </div>
      <Input
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        placeholder="…ou coller l’URL d’une image (https://)"
        className="h-9 text-xs"
        aria-label={`${label} — URL`}
      />
    </div>
  );
}
