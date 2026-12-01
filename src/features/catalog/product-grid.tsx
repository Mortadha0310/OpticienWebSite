"use client";

import { motion } from "framer-motion";
import { EASE } from "@/components/site/motion";
import { ProductCard, type CardContext } from "./product-card";
import type { ProductCard as ProductCardType } from "@/types/models";

export function ProductGrid({ products, ctx, columns = 3 }: { products: ProductCardType[]; ctx: CardContext; columns?: 3 | 4 }) {
  return (
    <ul className={columns === 4 ? "grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4" : "grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 md:gap-y-16"}>
      {products.map((product, i) => (
        <motion.li
          key={product.id}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -6% 0px" }}
          transition={{ duration: 0.9, ease: EASE, delay: (i % 3) * 0.06 }}
          className="relative"
        >
          <ProductCard
            product={product}
            ctx={ctx}
            priority={i < 3}
            sizes={columns === 4 ? "(min-width:1280px) 22vw, (min-width:768px) 31vw, 48vw" : "(min-width:1024px) 23vw, (min-width:768px) 31vw, 48vw"}
          />
        </motion.li>
      ))}
    </ul>
  );
}
