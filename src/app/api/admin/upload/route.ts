import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import sharp, { type OutputInfo } from "sharp";
import { getAdminUser } from "@/lib/admin/auth";
import { getServiceClient } from "@/lib/supabase/service";
import { isSameOrigin, rateLimit } from "@/lib/security";

const MAX_BYTES = 8 * 1024 * 1024;
const FOLDERS = ["products", "brands", "categories", "collections", "homepage", "settings"] as const;

/** Detects the real image type from the file signature (never trust the extension). */
function sniff(buf: Buffer): "jpeg" | "png" | "webp" | "avif" | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (buf.toString("ascii", 4, 8) === "ftyp" && /avi[fs]/.test(buf.toString("ascii", 8, 12))) return "avif";
  return null;
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request.headers)) return NextResponse.json({ error: "Origine refusée." }, { status: 403 });
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  if (!rateLimit(`upload:${admin.id}`, 120, 60_000).ok) {
    return NextResponse.json({ error: "Trop d’envois, réessayez dans une minute." }, { status: 429 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const folderRaw = String(form?.get("folder") ?? "products");
  const folder = (FOLDERS as readonly string[]).includes(folderRaw) ? folderRaw : "products";
  if (!(file instanceof File)) return NextResponse.json({ error: "Aucun fichier reçu." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Image trop lourde (8 Mo maximum)." }, { status: 413 });

  const input = Buffer.from(await file.arrayBuffer());
  if (!sniff(input)) return NextResponse.json({ error: "Format non supporté (JPEG, PNG, WebP ou AVIF)." }, { status: 415 });

  // Re-encode: strips metadata (EXIF/GPS), fixes orientation, bounds the size.
  const maxSize = folder === "brands" || folder === "settings" ? 1000 : 2400;
  let output: Buffer;
  let info: OutputInfo;
  try {
    const result = await sharp(input, { failOn: "error", limitInputPixels: 80_000_000 })
      .rotate()
      .resize({ width: maxSize, height: maxSize, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84, effort: 4 })
      .toBuffer({ resolveWithObject: true });
    output = result.data;
    info = result.info;
  } catch {
    return NextResponse.json({ error: "Image illisible ou corrompue." }, { status: 422 });
  }

  const sb = getServiceClient();
  if (!sb) return NextResponse.json({ error: "Stockage non configuré." }, { status: 500 });
  const now = new Date();
  const path = `${folder}/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.webp`;
  const { error } = await sb.storage.from("media").upload(path, output, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) {
    console.error("[upload]", error.message);
    return NextResponse.json({ error: "Échec de l’envoi vers le stockage." }, { status: 500 });
  }
  const { data } = sb.storage.from("media").getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl, path, width: info.width, height: info.height });
}
