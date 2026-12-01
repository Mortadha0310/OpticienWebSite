import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getServiceClient } from "@/lib/supabase/service";
import { getClientIp, hashIp, isBot, isSameOrigin, rateLimit } from "@/lib/security";

const schema = z.object({
  type: z.enum(["page_view", "product_view", "whatsapp_click", "phone_click", "search"]),
  productId: z.guid().optional().nullable(),
  path: z.string().max(500).optional(),
  referrer: z.string().max(500).optional(),
  sessionId: z.string().max(64).optional(),
  query: z.string().max(80).optional(),
});

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request.headers) || isBot(request.headers.get("user-agent"))) {
    return new NextResponse(null, { status: 204 });
  }
  const ipKey = hashIp(getClientIp(request.headers));
  if (!rateLimit(`track:${ipKey}`, 120, 60_000).ok) {
    return new NextResponse(null, { status: 429 });
  }

  let body: unknown;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return new NextResponse(null, { status: 400 });

  const sb = getServiceClient();
  if (!sb) return new NextResponse(null, { status: 204 });

  const { type, productId, path, referrer, sessionId, query } = parsed.data;
  const { error } = await sb.rpc("record_event", {
    p_event_type: type,
    p_product_id: productId ?? null,
    p_path: path ?? null,
    p_referrer: referrer ?? null,
    p_session_id: sessionId ?? null,
    p_metadata: query ? { query } : {},
  });
  if (error) console.error("[track]", error.message);
  return new NextResponse(null, { status: 204 });
}
