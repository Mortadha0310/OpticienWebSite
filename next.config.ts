import type { NextConfig } from "next";
import { getAllowedImageHosts } from "./src/lib/image-hosts";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const isLocalSupabase = /^https?:\/\/(localhost|127\.0\.0\.1)/.test(supabaseUrl);

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 75, 85],
    deviceSizes: [420, 640, 828, 1080, 1280, 1600, 2048],
    remotePatterns: getAllowedImageHosts().map((hostname) => ({
      protocol: isLocalSupabase && /^(localhost|127\.0\.0\.1)$/.test(hostname) ? ("http" as const) : ("https" as const),
      hostname,
    })),
    // Only needed when Supabase runs locally during development.
    dangerouslyAllowLocalIP: isLocalSupabase,
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
