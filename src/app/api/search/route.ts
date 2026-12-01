import { NextResponse, type NextRequest } from "next/server";
import { getCatalog } from "@/lib/data/products";
import { getSiteSettings } from "@/lib/data/site";
import { parseCatalogParams } from "@/features/catalog/params";
import { getClientIp, hashIp, rateLimit } from "@/lib/security";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return NextResponse.json({ hits: [], total: 0 });

  if (!rateLimit(`search:${hashIp(getClientIp(request.headers))}`, 60, 60_000).ok) {
    return NextResponse.json({ hits: [], total: 0 }, { status: 429 });
  }

  const [result, settings] = await Promise.all([getCatalog(parseCatalogParams({ q })), getSiteSettings()]);
  const hits = result.products.slice(0, 6).map((p) => ({
    slug: p.slug,
    name: p.name,
    brand: p.brand?.name ?? null,
    price: p.effective_price,
    image: p.images[0]?.url ?? null,
    currency: settings.currency,
  }));
  return NextResponse.json(
    { hits, total: result.total },
    { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=300" } },
  );
}
