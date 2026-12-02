"use client";

export interface UploadedImage {
  url: string;
  path: string;
  width: number;
  height: number;
}

export type UploadFolder = "products" | "brands" | "categories" | "collections" | "homepage" | "settings";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const ACCEPT_ATTR = ACCEPTED.join(",");
const MAX_INPUT = 25 * 1024 * 1024;

/**
 * Downscales large photos in the browser before upload (keeps requests under
 * serverless body limits); the server re-encodes and validates them again.
 */
async function prepare(file: File): Promise<Blob> {
  if (file.size <= 3.5 * 1024 * 1024 || typeof createImageBitmap === "undefined") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    // Keep transparency (try-on overlays) by re-encoding PNG/WebP as WebP.
    const type = file.type === "image/png" || file.type === "image/webp" ? "image/webp" : "image/jpeg";
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9));
    return blob ?? file;
  } catch {
    return file;
  }
}

export async function uploadImage(file: File, folder: UploadFolder): Promise<UploadedImage> {
  if (!ACCEPTED.includes(file.type)) throw new Error(`« ${file.name} » : format non supporté (JPEG, PNG, WebP, AVIF).`);
  if (file.size > MAX_INPUT) throw new Error(`« ${file.name} » : fichier trop volumineux.`);
  const body = new FormData();
  body.append("file", await prepare(file), file.name);
  body.append("folder", folder);
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const json = (await res.json().catch(() => ({}))) as Partial<UploadedImage> & { error?: string };
  if (!res.ok || !json.url || !json.path) throw new Error(json.error || "Échec de l’envoi de l’image.");
  return { url: json.url, path: json.path, width: json.width ?? 0, height: json.height ?? 0 };
}
