"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type TrackType = "page_view" | "product_view" | "whatsapp_click" | "phone_click" | "search";

function sessionId() {
  try {
    let id = sessionStorage.getItem("sid");
    if (!id) {
      id = crypto.randomUUID().replace(/-/g, "").slice(0, 24);
      sessionStorage.setItem("sid", id);
    }
    return id;
  } catch {
    return undefined;
  }
}

/** Sends an anonymous analytics event (no cookies, no personal data). */
export function track(type: TrackType, data: { productId?: string; query?: string } = {}) {
  if (typeof window === "undefined") return;
  if (navigator.doNotTrack === "1") return;
  const body = JSON.stringify({
    type,
    productId: data.productId,
    query: data.query,
    path: window.location.pathname,
    referrer: document.referrer ? document.referrer.slice(0, 500) : undefined,
    sessionId: sessionId(),
  });
  try {
    const blob = new Blob([body], { type: "application/json" });
    if (navigator.sendBeacon?.("/api/track", blob)) return;
  } catch {
    /* fall through */
  }
  void fetch("/api/track", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(
    () => undefined,
  );
}

/** Records a page view on every client-side navigation. */
export function PageViewTracker() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname.startsWith("/produit/")) return; // product pages send a richer product_view event
    track("page_view");
  }, [pathname]);
  return null;
}

export function ProductViewTracker({ productId }: { productId: string }) {
  useEffect(() => {
    track("product_view", { productId });
  }, [productId]);
  return null;
}
