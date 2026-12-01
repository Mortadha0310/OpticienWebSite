import Link from "next/link";
import { cn } from "@/lib/utils";
import { SmartImage } from "@/components/ui/smart-image";

/**
 * Store wordmark. Uses the uploaded logo when configured in the admin,
 * otherwise a typographic wordmark built from the store name.
 */
export function Logo({
  name,
  logoUrl,
  className,
  onClick,
}: {
  name: string;
  logoUrl?: string | null;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link href="/" onClick={onClick} className={cn("inline-flex items-center", className)} aria-label={`${name} — accueil`}>
      {logoUrl ? (
        <span className="relative block h-9 w-36 [filter:var(--logo-filter,none)]">
          <SmartImage src={logoUrl} alt={name} fill sizes="144px" className="object-contain object-left" priority />
        </span>
      ) : (
        <span className="flex items-center gap-2.5 whitespace-nowrap font-display text-[1.375rem] font-[680] leading-none tracking-[-0.03em] [font-variation-settings:'wdth'_78]">
          <span aria-hidden className="eyelet" />
          {name}
        </span>
      )}
    </Link>
  );
}
