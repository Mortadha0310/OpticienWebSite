"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { WhatsAppIcon } from "@/components/icons/social";
import { track } from "@/components/site/tracker";
import { cn } from "@/lib/utils";
import { t } from "@/i18n";
import type { ProductCard } from "@/types/models";
import { PriceTag, StockLabel, type CardContext } from "./product-meta";

export function QuickView({
  open,
  onOpenChange,
  product,
  ctx,
  whatsappLink,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: ProductCard;
  ctx: CardContext;
  whatsappLink: string | null;
}) {
  const [index, setIndex] = React.useState(0);
  const image = product.images[index] ?? product.images[0];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl p-0 sm:p-0">
        <div className="grid md:grid-cols-2">
          <div className="bg-sand">
            <div className="relative aspect-[4/5]">
              <SmartImage key={image?.url} src={image?.url} alt={image?.alt || product.name} fill sizes="(min-width:768px) 450px, 90vw" className="object-cover" />
            </div>
            {product.images.length > 1 ? (
              <div className="flex gap-2 p-3">
                {product.images.slice(0, 5).map((img, i) => (
                  <button
                    key={img.url + i}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Image ${i + 1}`}
                    className={cn("relative aspect-square w-14 overflow-hidden border", i === index ? "border-ink" : "border-transparent opacity-70")}
                  >
                    <SmartImage src={img.url} alt="" fill sizes="56px" className="object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <div className="flex flex-col p-6 sm:p-10">
            <DialogTitle className="display-md">{product.name}</DialogTitle>
            <DialogDescription className="mt-2">
              {product.brand ? `${product.brand.name} · ` : ""}
              <span className="figure">
                {t.common.reference} {product.reference}
              </span>
            </DialogDescription>
            <PriceTag product={product} currency={ctx.currency} className="mt-6 text-xl" />
            <StockLabel status={product.stock_status} className="mt-3" />
            <div className="mt-auto flex flex-col gap-3 pt-10">
              <Button asChild size="lg">
                <Link href={`/produit/${product.slug}`} onClick={() => onOpenChange(false)}>
                  {t.common.viewProduct} <ArrowRight />
                </Link>
              </Button>
              {whatsappLink ? (
                <Button asChild variant="outline" size="lg">
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track("whatsapp_click", { productId: product.id })}
                  >
                    <WhatsAppIcon /> {t.product.askInfo}
                  </a>
                </Button>
              ) : (
                <Button asChild variant="outline" size="lg">
                  <Link href={`/contact?produit=${product.slug}`}>{t.product.askInfo}</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
