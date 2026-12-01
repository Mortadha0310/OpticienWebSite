"use client";

import * as React from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
import { cn, whatsappHref, absoluteUrl } from "@/lib/utils";
import { t } from "@/i18n";
import { SmartImage } from "@/components/ui/smart-image";
import { WhatsAppIcon } from "@/components/icons/social";
import { track } from "@/components/site/tracker";
import type { ProductCard as ProductCardType } from "@/types/models";
import { QuickView } from "./quick-view";
import { PriceTag, ProductBadges, StockLabel, type CardContext } from "./product-meta";

export type { CardContext };

export function ProductCard({
  product,
  ctx,
  priority = false,
  sizes = "(min-width: 1280px) 24vw, (min-width: 768px) 32vw, 48vw",
  className,
}: {
  product: ProductCardType;
  ctx: CardContext;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  const [quickOpen, setQuickOpen] = React.useState(false);
  const [main, secondary] = product.images;
  const href = `/produit/${product.slug}`;
  const wa = whatsappHref(ctx.whatsapp, t.product.whatsappMessage(product.name, product.reference, absoluteUrl(href)));

  return (
    <article className={cn("group/card relative", className)}>
      <div className="relative aspect-[4/5] overflow-hidden bg-sand">
        <Link href={href} className="absolute inset-0 block" aria-label={product.name} tabIndex={-1}>
          <SmartImage
            src={main?.url}
            alt={main?.alt || product.name}
            fill
            sizes={sizes}
            priority={priority}
            className={cn(
              "object-cover transition-[transform,opacity] duration-[1.2s] ease-[var(--ease-out-expo)] group-hover/card:scale-[1.04]",
              secondary && "group-hover/card:opacity-0",
            )}
          />
          {secondary ? (
            <SmartImage
              src={secondary.url}
              alt=""
              aria-hidden
              fill
              sizes={sizes}
              className="scale-[1.04] object-cover opacity-0 transition-[transform,opacity] duration-[1.2s] ease-[var(--ease-out-expo)] group-hover/card:scale-100 group-hover/card:opacity-100"
            />
          ) : null}
        </Link>

        <ProductBadges product={product} className="pointer-events-none absolute start-3 top-3" />

        <div className="absolute inset-x-3 bottom-3 flex translate-y-2 gap-2 opacity-0 transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] group-hover/card:translate-y-0 group-hover/card:opacity-100 group-focus-within/card:translate-y-0 group-focus-within/card:opacity-100 max-md:hidden">
          <button
            type="button"
            onClick={() => setQuickOpen(true)}
            className="flex h-10 flex-1 items-center justify-center gap-2 bg-paper/95 text-[0.6875rem] font-semibold uppercase tracking-[0.16em] backdrop-blur transition-colors hover:bg-ink hover:text-paper"
          >
            <Eye className="size-3.5" strokeWidth={1.6} /> {t.common.quickView}
          </button>
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { productId: product.id })}
              className="grid size-10 place-items-center bg-paper/95 backdrop-blur transition-colors hover:bg-ink hover:text-paper"
              aria-label={`${t.common.whatsapp} — ${product.name}`}
            >
              <WhatsAppIcon className="size-4" />
            </a>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {product.brand ? <p className="label-xs truncate text-stone">{product.brand.name}</p> : null}
          <h3 className="mt-1 font-display text-[1.35rem] leading-[1.1] md:text-[1.5rem]">
            <Link href={href} className="after:absolute after:inset-0 md:after:content-none">
              {product.name}
            </Link>
          </h3>
          <StockLabel status={product.stock_status} className="mt-2" />
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <PriceTag product={product} currency={ctx.currency} className="text-[0.9375rem]" />
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { productId: product.id })}
              className="relative z-10 grid size-8 place-items-center border border-line md:hidden"
              aria-label={`${t.common.whatsapp} — ${product.name}`}
            >
              <WhatsAppIcon className="size-3.5" />
            </a>
          ) : null}
        </div>
      </div>

      <QuickView open={quickOpen} onOpenChange={setQuickOpen} product={product} ctx={ctx} whatsappLink={wa} />
    </article>
  );
}
