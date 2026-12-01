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
        <span className="relative block h-9 w-36">
          <SmartImage src={logoUrl} alt={name} fill sizes="144px" className="object-contain object-left" priority />
        </span>
      ) : (
        <span className="font-display text-[1.65rem] leading-none tracking-[-0.01em] whitespace-nowrap">
          {name}
        </span>
      )}
    </Link>
  );
}
