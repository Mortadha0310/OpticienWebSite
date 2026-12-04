"use client";

import * as React from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
import { cn, frameCode, whatsappHref, absoluteUrl } from "@/lib/utils";
import { t } from "@/i18n";
import { SmartImage } from "@/components/ui/smart-image";
import { WhatsAppIcon } from "@/components/icons/social";
import { track } from "@/components/site/tracker";
import type { ProductCard as ProductCardType } from "@/types/models";
import { WorkshopTag } from "@/components/site/workshop-tag";
import { QuickView } from "./quick-view";
import {
  PriceTag,
  ProductBadges,
  StockLabel,
  type CardContext,
} from "./product-meta";

export type { CardContext };

/**
 * A frame in its tray compartment, with its workshop tag: name, brand and the
 * real measurements (lens □ bridge temple). On hover the second photo comes up
 * and the tag lifts.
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
  const wa = whatsappHref(
    ctx.whatsapp,
    t.product.whatsappMessage(
      product.name,
      product.reference,
      absoluteUrl(href),
    ),
  );
  const code = frameCode(product);

  return (
    <article
      className={cn("group/card relative flex h-full flex-col", className)}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-sand">
        <Link
          href={href}
          className="absolute inset-0 block"
          aria-label={product.name}
          tabIndex={-1}
        >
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

        <ProductBadges
          product={product}
          className="pointer-events-none absolute start-2.5 top-2.5"
        />

        <div className="absolute end-2.5 top-2.5 flex gap-1.5 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 group-focus-within/card:opacity-100 max-md:hidden">
          <button
            type="button"
            onClick={() => setQuickOpen(true)}
            className="grid size-9 place-items-center bg-paper text-ink transition-colors hover:bg-ink hover:text-paper"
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
              className="grid size-9 place-items-center bg-paper text-ink transition-colors hover:bg-ink hover:text-paper"
              aria-label={`${t.common.whatsapp} — ${product.name}`}
              title={t.common.whatsapp}
            >
              <WhatsAppIcon className="size-4" />
            </a>
          ) : null}
        </div>
      </div>

      {/* The workshop tag, hung at the foot of the photo */}
      <WorkshopTag
        hole="var(--paper)"
        compact
        className="relative z-[1] -mt-6 me-2 flex-1 transition-transform duration-500 ease-[var(--ease-out-expo)] md:group-hover/card:-translate-y-1.5"
      >
        <div className="@container flex h-full flex-col py-3.5 pe-3 sm:pe-4">
          <div className="flex flex-col gap-1.5 @[13rem]:flex-row @[13rem]:items-start @[13rem]:justify-between @[13rem]:gap-3">
            <div className="min-w-0">
              <h3 className="line-clamp-2 text-[1rem] font-semibold leading-tight tracking-[-0.01em] @[13rem]:text-[1.0625rem]">
                <Link
                  href={href}
                  className="after:absolute after:inset-0 md:after:content-none"
                >
                  {product.name}
                </Link>
              </h3>
              {product.brand ? (
                <p className="mt-0.5 truncate text-sm text-stone">
                  {product.brand.name}
                </p>
              ) : null}
            </div>
            <PriceTag
              product={product}
              currency={ctx.currency}
              className="shrink-0 flex-wrap gap-x-2 gap-y-0 text-[0.875rem]"
            />
          </div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-3">
            <StockLabel status={product.stock_status} />
            <span className="figure whitespace-nowrap text-stone">
              {code ?? product.reference}
            </span>
          </div>
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { productId: product.id })}
              className="relative z-10 mt-3 inline-flex h-10 items-center justify-center gap-2 border border-line text-[0.8125rem] font-semibold md:hidden"
              aria-label={`${t.common.whatsapp} — ${product.name}`}
            >
              <WhatsAppIcon className="size-3.5" /> Demander
            </a>
          ) : null}
        </div>
      </WorkshopTag>

      <QuickView
        open={quickOpen}
        onOpenChange={setQuickOpen}
        product={product}
        ctx={ctx}
        whatsappLink={wa}
      />
    </article>
  );
}
