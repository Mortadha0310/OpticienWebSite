/**
 * Hosts whose images are optimised by next/image. Shared by next.config.ts and
 * the <SmartImage> component (which falls back to an unoptimised <img> for
 * any other host, so that URLs pasted in the admin never break the page).
 */
export function getAllowedImageHosts(): string[] {
  const hosts = new Set<string>(["images.unsplash.com"]);
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (supabase) {
    try {
      hosts.add(new URL(supabase).hostname);
    } catch {
      /* ignore malformed URL */
    }
  }
  for (const h of (process.env.NEXT_PUBLIC_IMAGE_HOSTS ?? "").split(",")) {
    const host = h.trim();
    if (host) hosts.add(host);
  }
  return Array.from(hosts);
}

export function isOptimizableImage(src: string) {
  if (src.startsWith("/")) return true;
  try {
    const { hostname } = new URL(src);
    return getAllowedImageHosts().includes(hostname);
  } catch {
    return false;
  }
}
