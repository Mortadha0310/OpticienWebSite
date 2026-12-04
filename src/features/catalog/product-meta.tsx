import { cn, formatPrice } from "@/lib/utils";
import { t } from "@/i18n";
import type { ProductCard as ProductCardType } from "@/types/models";

export interface CardContext {
  currency: string;
  whatsapp: string | null;
}

export function StockLabel({ status, className }: { status: ProductCardType["stock_status"]; className?: string }) {
  const tone =
    status === "in_stock" ? "bg-success" : status === "low_stock" ? "bg-accent" : status === "on_order" ? "bg-stone" : "bg-danger";
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[0.8125rem] text-stone", className)}>
      <span className={cn("size-2 rounded-full", tone)} aria-hidden />
      {t.stock[status]}
    </span>
  );
}

/**
 * Status labels. A card shows only the most useful one (new, then price drop,
 * then best-seller): a row of labels on every photo reads as noise.
 */
export function ProductBadges({ product, className, max = 1 }: { product: ProductCardType; className?: string; max?: number }) {
  const badges: string[] = [];
  if (product.is_new) badges.push(t.badges.new);
  if (product.discount_price != null) badges.push(t.badges.sale);
  if (product.is_bestseller) badges.push(t.badges.bestseller);
  if (!badges.length) return null;
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {badges.slice(0, max).map((b) => (
        <span key={b} className="bg-ink px-2 py-1 text-[0.75rem] font-semibold leading-none text-paper">
          {b}
        </span>
      ))}
    </div>
  );
}

export function PriceTag({ product, currency, className }: { product: ProductCardType; currency: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline gap-2 font-mono font-medium tabular-nums [font-variation-settings:'wdth'_88]", className)}>
      {product.discount_price != null ? (
        <>
          <span>{formatPrice(product.discount_price, currency)}</span>
          <s className="text-[0.8em] text-stone">{formatPrice(product.price, currency)}</s>
        </>
      ) : (
        <span>{formatPrice(product.price, currency)}</span>
      )}
    </span>
  );
}
