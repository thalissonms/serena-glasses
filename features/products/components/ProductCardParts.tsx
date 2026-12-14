"use client";
/**
 * Subcomponentes visuais de cabeçalho e mídia do card Y2K desktop.
 */

import clsx from "clsx";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { discountPercentage } from "@features/products/utils/formatPrice";
import type { Product, ProductVariant } from "@features/products/types/product.types";
import { WishlistButtonY2K } from "@features/wishlist/components/WishlistButtonY2K";
import { Sublogo } from "@shared/components/layout/Logos/Sublogo";
import { ProductBadgeY2K } from "./ProductBadge";

export type IndexedVariant = ProductVariant & { uniqueIndex: number };

export function ProductCardHeader({ product }: { product: Product }) {
  const { t } = useTranslation("products");
  const hasBadges =
    product.isNew || product.isOutlet || (product.isOnSale && product.compareAtPrice);

  return (
    <div className="relative z-10 h-19 w-full p-2">
      <div className="relative isolate h-full w-full rounded-lg border-4 border-brand-black/75 bg-brand-pink-light/60 dark:bg-brand-pink-light/90">
        <div className="absolute bottom-0 left-0 isolate h-[90%] w-[97%] rounded-e-lg rounded-tl-lg rounded-bl-sm bg-brand-pink/75 dark:bg-brand-pink/80">
          <div className="flex items-center justify-between gap-1 px-2 py-0.5">
            {hasBadges ? (
              <div className="ml-1 flex gap-0.5">
                {product.isNew && <ProductBadgeY2K variant="new">{t("card.newBadge")}</ProductBadgeY2K>}
                {product.isOutlet && <ProductBadgeY2K variant="outlet">{t("card.outletBadge")}</ProductBadgeY2K>}
                {product.isOnSale && product.compareAtPrice && (
                  <ProductBadgeY2K variant="sale">
                    -{discountPercentage(product.price, product.compareAtPrice)}%
                  </ProductBadgeY2K>
                )}
              </div>
            ) : (
              <div className="ml-2 flex items-center">
                <Sublogo className="h-8 w-8 text-brand-black/80" />
              </div>
            )}
            <WishlistButtonY2K productId={product.id} />
          </div>
          <div className="absolute top-0 right-0 -z-1 h-[90%] w-[97%] rounded-bl-lg bg-brand-white/30" />
        </div>
      </div>
    </div>
  );
}

export function ProductCardMedia({ product }: { product: Product }) {
  const primaryImage = product.images.find((img) => img.isPrimary) ?? product.images[0];

  return (
    <div className="relative -mt-5 flex h-64 w-full items-center overflow-hidden sm:-mt-6 sm:h-72 md:h-96 lg:-mt-8 lg:h-101">
      <div className="absolute top-8 right-2 z-10 flex gap-1 rounded-full bg-brand-pink/20 px-2 py-1 backdrop-blur-sm" aria-hidden="true">
        {product.images.map((_, i) => (
          <div key={i} className={clsx("relative h-3 w-3 rounded-md", i === 0 ? "bg-brand-pink" : "bg-brand-black/25")}>
            <div className={clsx("absolute top-0 left-0 h-2.25 w-2.25 rounded-md", i === 0 ? "bg-brand-white/30" : "bg-brand-white/20")} />
          </div>
        ))}
      </div>

      {primaryImage ? (
        <Image
          src={primaryImage.url}
          alt={primaryImage.alt || product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={clsx(
            "absolute object-cover transition-transform duration-500",
            !product.inStock ? "opacity-50 grayscale" : "group-hover:scale-105",
          )}
          draggable={false}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center opacity-20">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} className="h-12 w-12">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
          </svg>
        </div>
      )}
    </div>
  );
}
