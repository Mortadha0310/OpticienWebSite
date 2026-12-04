"use client";

import { usePathname } from "next/navigation";

/** Pages that already end on this invitation (or are the try-on itself) skip the closing band. */
const WITHOUT_BAND = ["/essayage", "/a-propos"];

export function FooterCta({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (WITHOUT_BAND.some((p) => pathname === p || pathname.startsWith(`${p}/`)))
    return null;
  return <>{children}</>;
}
