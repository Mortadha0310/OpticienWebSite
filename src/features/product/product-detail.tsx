"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Mail, Minus, Phone, Plus, ScanFace } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { WhatsAppIcon } from "@/components/icons/social";
import { EASE } from "@/components/site/motion";
import { track } from "@/components/site/tracker";
import {
  PriceTag,
  ProductBadges,
  StockLabel,
} from "@/features/catalog/product-meta";
import { ContactForm } from "@/features/contact/contact-form";
import { cn, frameCode, telHref, whatsappHref } from "@/lib/utils";
import { t } from "@/i18n";
import type { ProductDetail as Product } from "@/types/models";
import { ProductGallery } from "./gallery";
import { FrameDiagram } from "./frame-diagram";
import { ModelWearing } from "@/features/tryon/model-wearing";

export function ProductDetail({
  product,
  currency,
  whatsapp,
  phone,
  productUrl,
}: {
  product: Product;
  currency: string;
  whatsapp: string | null;
  phone: string | null;
  productUrl: string;
}) {
  const [imageIndex, setImageIndex] = React.useState(0);
  const [variantId, setVariantId] = React.useState<string | null>(
    product.variants[0]?.id ?? null,
  );
  const [formOpen, setFormOpen] = React.useState(false);
  // Mobile: the sticky action bar appears only once the inline actions are out of view.
  const actionsRef = React.useRef<HTMLDivElement>(null);
  const [actionsVisible, setActionsVisible] = React.useState(true);
  React.useEffect(() => {
    const el = actionsRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) =>
      setActionsVisible(
        !!entry?.isIntersecting || (entry?.boundingClientRect.top ?? 0) > 0,
      ),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const variant = product.variants.find((v) => v.id === variantId) ?? null;

  const message = t.product.whatsappMessage(
    variant ? `${product.name} — ${variant.color_name}` : product.name,
    product.reference,
    productUrl,
  );
  const wa = whatsappHref(whatsapp, message);
  const tel = telHref(phone);
  const code = frameCode(product);

  const selectVariant = (id: string) => {
    setVariantId(id);
    const v = product.variants.find((x) => x.id === id);
    if (v?.image_id) {
      const i = product.images.findIndex((img) => img.id === v.image_id);
      if (i >= 0) setImageIndex(i);
    }
  };

  const specs = [
    { label: t.product.shape, value: product.frame_shape },
    { label: t.product.material, value: product.frame_material },
    { label: t.product.color, value: product.frame_color },
    { label: t.product.lens, value: product.lens_type },
    { label: "Genre", value: t.gender[product.gender] },
    { label: "Catégorie", value: product.category?.name },
  ].filter((s): s is { label: string; value: string } => !!s.value);

  const hasDimensions = [
    product.frame_width,
    product.lens_width,
    product.bridge_width,
    product.temple_length,
  ].some((v) => v != null);

  return (
    <div className="grid gap-5 md:grid-cols-12 md:gap-8 lg:gap-16">
      <div className="md:col-span-7">
        <ProductGallery
          images={product.images}
          name={product.name}
          index={imageIndex}
          onIndexChange={setImageIndex}
        />
      </div>

      <div className="md:col-span-5">
        <div className="md:sticky md:top-[calc(var(--header-h)+2rem)]">
          <motion.div
            initial={{ y: -10 }}
            animate={{ y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 0.1 }}
            className="flex flex-col"
          >
            <h1 className="display-lg">{product.name}</h1>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[0.9375rem] text-stone">
              {product.brand ? (
                <Link
                  href={`/marques/${product.brand.slug}`}
                  className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-[0.3em] hover:decoration-ink"
                >
                  {product.brand.name}
                </Link>
              ) : null}
              <span>
                {t.common.reference}{" "}
                <span className="figure">{product.reference}</span>
              </span>
            </p>

            {/* The spec panel: price, availability and the frame code. */}
            <div className="mt-5 rounded-2xl bg-white md:mt-8">
              <div className="px-5 py-4">
                <div className="flex items-end justify-between gap-6">
                  <PriceTag
                    product={
                      variant?.price_override != null
                        ? {
                            ...product,
                            discount_price: null,
                            price: variant.price_override,
                          }
                        : product
                    }
                    currency={currency}
                    className="text-[1.5rem] leading-none"
                  />
                  <StockLabel
                    status={variant?.stock_status ?? product.stock_status}
                  />
                </div>
                <ProductBadges product={product} max={3} className="mt-3" />
                {code ? (
                  <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-4">
                    <span className="text-sm text-stone">
                      Verre □ pont · branche (mm)
                    </span>
                    <span className="figure text-[0.9375rem] text-ink">
                      {code}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>

            {product.variants.length > 0 ? (
              <div className="mt-8 max-md:order-1">
                <p className="text-[0.9375rem] font-semibold">
                  {t.product.colors}{" "}
                  <span className="font-normal text-stone">
                    — {variant?.color_name}
                  </span>
                </p>
                <ul className="mt-4 flex flex-wrap gap-3">
                  {product.variants.map((v) => (
                    <li key={v.id}>
                      <button
                        type="button"
                        onClick={() => selectVariant(v.id)}
                        aria-pressed={v.id === variantId}
                        aria-label={`${v.color_name} — ${t.stock[v.stock_status]}`}
                        title={v.color_name}
                        className={cn(
                          "grid size-10 place-items-center rounded-full border transition-colors duration-300",
                          v.id === variantId
                            ? "border-ink"
                            : "border-transparent hover:border-line",
                        )}
                      >
                        <span
                          className={cn(
                            "size-7 rounded-full border border-black/10",
                            v.stock_status === "out_of_stock" && "opacity-40",
                          )}
                          style={{
                            background:
                              v.color_hex ?? "conic-gradient(#ddd,#999,#ddd)",
                          }}
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {product.tryon_image_url ? (
              <Link
                href={`/essayage?produit=${product.slug}`}
                className="group mt-8 flex items-center gap-5 rounded-2xl border border-line bg-white p-3 pe-5 transition-colors hover:border-ink/30 md:mt-10"
              >
                <ModelWearing
                  tryonImage={product.tryon_image_url}
                  model={product.gender === "homme" ? "homme" : "femme"}
                  className="w-20 shrink-0 sm:w-24"
                />
                <span className="min-w-0">
                  <span className="block text-[0.9375rem] font-semibold text-ink">
                    Portée par notre modèle
                  </span>
                  <span className="mt-1 block text-sm leading-snug text-stone">
                    Essayez-la ensuite sur votre visage, en direct ou depuis une
                    photo.
                  </span>
                </span>
              </Link>
            ) : null}

            <div
              ref={actionsRef}
              className={cn(
                "grid gap-3",
                product.tryon_image_url ? "mt-4" : "mt-5 md:mt-10",
              )}
            >
              <Button asChild variant="accent" size="lg" className="w-full">
                <Link href={`/essayage?produit=${product.slug}`}>
                  <ScanFace /> Essayer sur mon visage
                </Link>
              </Button>
              {wa ? (
                <Button asChild size="lg" className="w-full">
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      track("whatsapp_click", { productId: product.id })
                    }
                  >
                    <WhatsAppIcon /> {t.product.askInfo}
                  </a>
                </Button>
              ) : (
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => setFormOpen(true)}
                >
                  <Mail /> {t.product.askInfo}
                </Button>
              )}
              <div
                className={cn(
                  "grid gap-3",
                  tel && wa ? "grid-cols-2" : "grid-cols-1",
                )}
              >
                {wa ? (
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setFormOpen(true)}
                  >
                    <Mail /> {t.product.contactForm}
                  </Button>
                ) : null}
                {tel ? (
                  <Button asChild variant="outline" size="lg">
                    <a
                      href={tel}
                      onClick={() =>
                        track("phone_click", { productId: product.id })
                      }
                    >
                      <Phone /> {t.common.call}
                    </a>
                  </Button>
                ) : null}
              </div>
            </div>

            <div className="mt-10 border-t border-line max-md:order-2">
              {product.description ? (
                <Disclosure title="Description" defaultOpen>
                  <p className="whitespace-pre-line leading-relaxed text-stone">
                    {product.description}
                  </p>
                </Disclosure>
              ) : null}
              {specs.length ? (
                <Disclosure
                  title={t.product.details}
                  defaultOpen={!product.description}
                >
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                    {specs.map((s) => (
                      <div key={s.label}>
                        <dt className="text-[0.8125rem] text-stone">
                          {s.label}
                        </dt>
                        <dd className="mt-1">{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                </Disclosure>
              ) : null}
              {hasDimensions ? (
                <Disclosure title={t.product.dimensions}>
                  <FrameDiagram
                    frameWidth={product.frame_width}
                    lensWidth={product.lens_width}
                    bridgeWidth={product.bridge_width}
                    templeLength={product.temple_length}
                  />
                </Disclosure>
              ) : null}
              <Disclosure title="Conseil & ajustement">
                <p className="leading-relaxed text-stone">
                  Nos opticiens vous accompagnent pour le choix des verres, la
                  prise de mesures et l’ajustement de la monture à votre visage.
                  Contactez-nous pour connaître les options de verres adaptées à
                  votre correction.
                </p>
              </Disclosure>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Mobile: the action stays at hand while the visitor scrolls the photos. */}
      <div
        aria-hidden={actionsVisible}
        inert={actionsVisible}
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_20px_-14px_rgb(0_0_0/0.35)] transition-transform duration-500 ease-[var(--ease-out-expo)] md:hidden",
          actionsVisible && "translate-y-full",
        )}
      >
        <Link
          href={`/essayage?produit=${product.slug}`}
          aria-label="Essayer sur mon visage"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-white"
        >
          <ScanFace className="size-5" strokeWidth={1.75} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">
            {product.name}
            {code ? (
              <span className="figure ms-2 font-normal text-stone">{code}</span>
            ) : null}
          </p>
          <PriceTag
            product={
              variant?.price_override != null
                ? {
                    ...product,
                    discount_price: null,
                    price: variant.price_override,
                  }
                : product
            }
            currency={currency}
            className="text-[0.875rem]"
          />
        </div>
        {wa ? (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("whatsapp_click", { productId: product.id })}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-ink px-4 text-[0.9375rem] font-semibold text-white"
          >
            <WhatsAppIcon className="size-4" /> Demander
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setFormOpen(true)}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-ink px-4 text-[0.9375rem] font-semibold text-white"
          >
            <Mail className="size-4" /> Demander
          </button>
        )}
      </div>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-xl">
          <DialogTitle>{t.product.askInfo}</DialogTitle>
          <DialogDescription>
            Nous vous répondons rapidement par téléphone ou par e-mail.
          </DialogDescription>
          <div className="mt-8">
            <ContactForm
              compact
              product={{
                id: product.id,
                name: product.name,
                reference: product.reference,
              }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Disclosure({
  title,
  defaultOpen = false,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  const id = React.useId();
  return (
    <div className="border-b border-line">
      <button
        type="button"
        className="flex w-full items-center justify-between py-5 text-start"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <span className="text-[0.9375rem] font-semibold">{title}</span>
        {open ? (
          <Minus className="size-4" strokeWidth={1.75} />
        ) : (
          <Plus className="size-4" strokeWidth={1.75} />
        )}
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="pb-6">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
