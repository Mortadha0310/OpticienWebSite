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
        <span className="flex items-center gap-2 whitespace-nowrap font-display text-[1.3rem] font-[780] leading-none tracking-[-0.045em]">
          <span aria-hidden className="relative block h-3.5 w-6">
            <span className="absolute start-0 top-0 size-3.5 rounded-full border-[2.5px] border-current" />
            <span className="absolute end-0 top-0 size-3.5 rounded-full border-[2.5px] border-accent" />
          </span>
          {name}
        </span>
      )}
    </Link>
  );
}
