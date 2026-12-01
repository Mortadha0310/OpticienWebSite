"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, GripVertical, ImagePlus, Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";
import { ACCEPT_ATTR, uploadImage } from "@/components/admin/upload";

export interface EditableImage {
  id?: string | null;
  url: string;
  storage_path?: string | null;
  alt?: string | null;
  width?: number | null;
  height?: number | null;
  key: string;
}

/**
 * Product image manager: multiple upload (with preview), main image selection
 * (first position), reordering (drag & drop or arrows), alt text and deletion.
 */
export function ProductImagesManager({
  images,
  onChange,
  productName,
}: {
  images: EditableImage[];
  onChange: (images: EditableImage[]) => void;
  productName: string;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState<{ name: string; preview: string }[]>([]);
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);
  const imagesRef = React.useRef(images);
  React.useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  const upload = async (files: FileList | File[]) => {
    const list = Array.from(files).slice(0, 20 - images.length);
    if (!list.length) return;
    setUploading(list.map((f) => ({ name: f.name, preview: URL.createObjectURL(f) })));
    for (const file of list) {
      try {
        const res = await uploadImage(file, "products");
        const next = [
          ...imagesRef.current,
          { url: res.url, storage_path: res.path, width: res.width, height: res.height, alt: null, key: res.path },
        ];
        imagesRef.current = next;
        onChange(next);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Échec de l’envoi.");
      } finally {
        setUploading((u) => {
          const [done, ...rest] = u;
          if (done) URL.revokeObjectURL(done.preview);
          return rest;
        });
      }
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length || from === to) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item!);
    onChange(next);
  };

  return (
    <div>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {images.map((img, i) => (
          <li
            key={img.key}
            draggable
            onDragStart={() => setDragIndex(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIndex != null) move(dragIndex, i);
              setDragIndex(null);
            }}
            onDragEnd={() => setDragIndex(null)}
            className={cn("group border bg-white transition-opacity", i === 0 ? "border-ink" : "border-line", dragIndex === i && "opacity-40")}
          >
            <div className="relative aspect-[4/5] bg-sand">
              <SmartImage src={img.url} alt={img.alt || productName} fill sizes="240px" className="object-cover" />
              <span className="absolute start-2 top-2 flex items-center gap-1 bg-white/90 px-2 py-1 text-[0.625rem] font-semibold uppercase tracking-wide">
                <GripVertical className="size-3 cursor-grab text-stone" /> {i === 0 ? "Principale" : `#${i + 1}`}
              </span>
              <div className="absolute inset-x-2 bottom-2 flex justify-between gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
                <div className="flex gap-1">
                  <IconBtn label="Déplacer à gauche" onClick={() => move(i, i - 1)} disabled={i === 0}>
                    <ArrowLeft />
                  </IconBtn>
                  <IconBtn label="Déplacer à droite" onClick={() => move(i, i + 1)} disabled={i === images.length - 1}>
                    <ArrowRight />
                  </IconBtn>
                </div>
                <div className="flex gap-1">
                  {i !== 0 ? (
                    <IconBtn label="Définir comme image principale" onClick={() => move(i, 0)}>
                      <Star />
                    </IconBtn>
                  ) : null}
                  <IconBtn label="Supprimer l’image" onClick={() => onChange(images.filter((_, j) => j !== i))} danger>
                    <Trash2 />
                  </IconBtn>
                </div>
              </div>
            </div>
            <input
              value={img.alt ?? ""}
              onChange={(e) => onChange(images.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))}
              placeholder="Texte alternatif (SEO)"
              maxLength={200}
              className="w-full border-t border-line px-2.5 py-2 text-xs outline-none focus:bg-paper"
              aria-label={`Texte alternatif de l’image ${i + 1}`}
            />
          </li>
        ))}
        {uploading.map((u) => (
          <li key={u.preview} className="relative aspect-[4/5] overflow-hidden border border-line bg-sand">
            {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
            <img src={u.preview} alt="" className="h-full w-full object-cover opacity-50" />
            <span className="absolute inset-0 grid place-items-center">
              <Loader2 className="size-6 animate-spin" />
            </span>
          </li>
        ))}
        {images.length + uploading.length < 20 ? (
          <li>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (e.dataTransfer.files.length) void upload(e.dataTransfer.files);
              }}
              className="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 border border-dashed border-line bg-white text-sm text-stone transition-colors hover:border-ink hover:text-ink"
            >
              <ImagePlus className="size-6" strokeWidth={1.3} />
              Ajouter des images
              <span className="text-xs">JPEG, PNG, WebP — glisser-déposer</span>
            </button>
          </li>
        ) : null}
      </ul>
      <input ref={inputRef} type="file" accept={ACCEPT_ATTR} multiple className="hidden" onChange={(e) => e.target.files && void upload(e.target.files)} />
      <p className="mt-3 text-xs text-stone">
        La première image est l’image principale, la deuxième s’affiche au survol dans le catalogue. Les images sont optimisées
        automatiquement (WebP, 2400 px max).
      </p>
    </div>
  );
}

function IconBtn({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn("grid size-7 place-items-center bg-white/95 shadow-sm disabled:opacity-30 [&_svg]:size-3.5", danger ? "text-danger" : "text-ink")}
    >
      {children}
    </button>
  );
}
