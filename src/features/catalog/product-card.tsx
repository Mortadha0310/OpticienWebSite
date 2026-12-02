"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, ScanFace } from "lucide-react";
import { cn, frameCode, whatsappHref, absoluteUrl } from "@/lib/utils";
import { t } from "@/i18n";
import { SmartImage } from "@/components/ui/smart-image";
import { WhatsAppIcon } from "@/components/icons/social";
import { track } from "@/components/site/tracker";
import type { ProductCard as ProductCardType } from "@/types/models";
import { QuickView } from "./quick-view";
import { PriceTag, ProductBadges, StockLabel, type CardContext } from "./product-meta";

export type { CardContext };

/**
 * A frame on a white panel: photo (second view on hover), name, brand, price,
 * the real measurements (lens □ bridge temple) and a direct "try it on" action.
 */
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
  const code = frameCode(product);

  return (
    <article
      className={cn(
        "group/card relative flex h-full flex-col rounded-2xl bg-white p-2 transition-shadow duration-500 hover:shadow-[0_24px_44px_-30px_rgb(15_18_22/0.4)]",
        className,
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-sand">
        <Link href={href} className="absolute inset-0 block" aria-label={product.name} tabIndex={-1}>
          <SmartImage
            src={main?.url}
            alt={main?.alt || product.name}
            fill
            sizes={sizes}
            priority={priority}
            className={cn(
              "object-cover transition-[transform,opacity] duration-700 ease-[var(--ease-out-expo)] group-hover/card:scale-[1.03]",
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
              className="scale-[1.03] object-cover opacity-0 transition-[transform,opacity] duration-700 ease-[var(--ease-out-expo)] group-hover/card:scale-100 group-hover/card:opacity-100"
            />
          ) : null}
        </Link>

        <ProductBadges product={product} className="pointer-events-none absolute start-2.5 top-2.5" />

        <div className="absolute end-2.5 top-2.5 flex gap-1.5 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 group-focus-within/card:opacity-100 max-md:hidden">
          <button
            type="button"
            onClick={() => setQuickOpen(true)}
            className="grid size-9 place-items-center rounded-full bg-white text-ink shadow-sm transition-colors hover:bg-ink hover:text-white"
            aria-label={`${t.common.quickView} — ${product.name}`}
            title={t.common.quickView}
          >
            <Eye className="size-4" strokeWidth={1.75} />
          </button>
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { productId: product.id })}
              className="grid size-9 place-items-center rounded-full bg-white text-ink shadow-sm transition-colors hover:bg-ink hover:text-white"
              aria-label={`${t.common.whatsapp} — ${product.name}`}
              title={t.common.whatsapp}
            >
              <WhatsAppIcon className="size-4" />
            </a>
          ) : null}
        </div>

        <Link
          href={`/essayage?produit=${product.slug}`}
          className="absolute inset-x-2.5 bottom-2.5 z-10 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-white/95 text-[0.8125rem] font-semibold text-ink shadow-sm transition-[opacity,transform,background-color,color] duration-300 hover:bg-accent hover:text-white md:translate-y-2 md:opacity-0 md:group-hover/card:translate-y-0 md:group-hover/card:opacity-100 md:group-focus-within/card:translate-y-0 md:group-focus-within/card:opacity-100"
          aria-label={`Essayer ${product.name} sur mon visage`}
        >
          <ScanFace className="size-4" strokeWidth={1.75} /> Essayer
        </Link>
      </div>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-[1rem] font-semibold leading-tight tracking-[-0.01em]">
              <Link href={href} className="after:absolute after:inset-0 md:after:content-none">
                {product.name}
              </Link>
            </h3>
            {product.brand ? <p className="mt-0.5 truncate text-sm text-stone">{product.brand.name}</p> : null}
          </div>
          <PriceTag product={product} currency={ctx.currency} className="shrink-0 text-[0.875rem]" />
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <StockLabel status={product.stock_status} />
          <span className="figure text-[0.8125rem] text-stone">{code ?? product.reference}</span>
        </div>
      </div>

      <QuickView open={quickOpen} onOpenChange={setQuickOpen} product={product} ctx={ctx} whatsappLink={wa} />
    </article>
  );
}
