"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

/** Pages that already end on this invitation (or are the try-on itself) skip the closing band. */
const WITHOUT_BAND = ["/essayage", "/a-propos", "/contact"];

function Band({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (WITHOUT_BAND.some((p) => pathname === p || pathname.startsWith(`${p}/`)))
    return null;
  return <>{children}</>;
}

/** The pathname is request data: prerender the band, then drop it where it is redundant. */
export function FooterCta({ children }: { children: React.ReactNode }) {
  return (
    <React.Suspense fallback={children}>
      <Band>{children}</Band>
    </React.Suspense>
  );
}
