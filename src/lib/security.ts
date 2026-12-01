import "server-only";
import { createHash } from "node:crypto";

/** Best-effort client IP from proxy headers (Vercel, Netlify, nginx…). */
export function getClientIp(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();
  return headers.get("x-real-ip") ?? headers.get("cf-connecting-ip") ?? "0.0.0.0";
}

/** IPs are never stored in clear: they are salted and hashed. */
export function hashIp(ip: string) {
  const secret = process.env.RATE_LIMIT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "optical-store";
  return createHash("sha256").update(`${secret}:${ip}`).digest("hex").slice(0, 40);
}

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

/**
 * Fixed-window in-memory rate limiter. It protects a single server instance;
 * the contact form additionally checks recent submissions in the database so
 * the limit also holds across serverless instances.
 */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (b.resetAt < now) buckets.delete(k);
  }
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }
  bucket.count += 1;
  return { ok: bucket.count <= limit, remaining: Math.max(0, limit - bucket.count) };
}

const BOT_PATTERN = /bot|crawler|spider|crawling|preview|facebookexternalhit|slurp|lighthouse|headless/i;

export function isBot(userAgent: string | null) {
  return !userAgent || BOT_PATTERN.test(userAgent);
}

/** Rejects cross-site POSTs to our endpoints (basic CSRF protection). */
export function isSameOrigin(headers: Headers) {
  const origin = headers.get("origin");
  if (!origin) return true;
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
