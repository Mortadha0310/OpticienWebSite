import { cn } from "@/lib/utils";

/**
 * A workshop tag: die-cut (chamfered) start end, a punched hole with a brass
 * eyelet, and a perforation line. `hole` is the colour seen through the hole.
 */
export function WorkshopTag({
  children,
  className,
  hole = "var(--sand)",
  shadow = true,
  compact = false,
}: {
  children: React.ReactNode;
  className?: string;
  hole?: string;
  shadow?: boolean;
  /** Narrower eyelet margin below `sm`, for tags on two-up phone grids. */
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        shadow &&
          "[filter:drop-shadow(0_10px_14px_rgb(0_0_0/0.18))_drop-shadow(0_1px_1px_rgb(0_0_0/0.12))]",
        className,
      )}
    >
      <div
        className={cn(
          "relative h-full bg-white ps-10 [clip-path:polygon(16px_0,100%_0,100%_100%,16px_100%,0_calc(100%-16px),0_16px)]",
          compact &&
            "max-sm:ps-7 max-sm:[clip-path:polygon(11px_0,100%_0,100%_100%,11px_100%,0_calc(100%-11px),0_11px)]",
        )}
        style={{ ["--hole" as string]: hole }}
      >
        <span
          aria-hidden
          className={cn(
            "eyelet absolute start-3 top-1/2 -translate-y-1/2",
            compact && "max-sm:start-2",
          )}
        />
        <span
          aria-hidden
          className={cn(
            "absolute inset-y-3 start-8 border-s border-dashed border-line",
            compact && "max-sm:start-[1.375rem]",
          )}
        />
        {children}
      </div>
    </div>
  );
}
