"use client";
/**
 * Subcomponentes visuais de cabeçalho e mídia do card Y2K mobile.
 */

import clsx from "clsx";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { discountPercentage } from "@features/products/utils/formatPrice";
import type { Product } from "@features/products/types/product.types";
import { WishlistButtonY2K } from "@features/wishlist/components/WishlistButtonY2K";
import { Sublogo } from "@shared/components/layout/Logos/Sublogo";
import { SmartLink } from "@shared/components/SmartLink";
import { ProductBadgeY2K } from "../ProductBadge";

export function ProductCardMobileHeader({ product }: { product: Product }) {
  const { t } = useTranslation("products");
  const hasBadges =
    product.isNew || product.isOutlet || (product.isOnSale && product.compareAtPrice);

  return (
    <div className="relative z-10 h-11 w-full p-0.75">
      <div className="relative isolate h-full w-full rounded-md border-2 border-brand-black/75 bg-brand-pink-light/60 dark:bg-brand-pink-light/90">
        <div className="absolute bottom-0 left-0 isolate h-[95%] w-[99%] rounded-e-md rounded-tl-md rounded-bl-sm bg-brand-pink/75 dark:bg-brand-pink/80">
          <div className="flex h-full items-center justify-between gap-0.5 px-px py-0.5">
            {hasBadges ? (
              <div className="ml-0.5 flex flex-wrap gap-px origin-left">
                {product.isNew && <ProductBadgeY2K variant="new" size="mobile">{t("card.newBadge")}</ProductBadgeY2K>}
                {product.isOutlet && <ProductBadgeY2K variant="outlet" size="mobile">{t("card.outletBadge")}</ProductBadgeY2K>}
                {product.isOnSale && product.compareAtPrice && (
                  <ProductBadgeY2K variant="sale" size="mobile">
                    -{discountPercentage(product.price, product.compareAtPrice)}%
                  </ProductBadgeY2K>
                )}
              </div>
            ) : (
              <div className="ml-1 flex items-center">
                <Sublogo className="h-6 w-6 text-brand-black/80" />
              </div>
            )}
            <div className="origin-right mr-px mt-1">
              <WishlistButtonY2K productId={product.id} size="mobile" />
            </div>
          </div>
          <div className="absolute top-0 right-0 -z-1 h-[90%] w-[99%] rounded-bl-md bg-brand-white/30" />
        </div>
      </div>
    </div>
  );
}

export function ProductCardMobileMedia({ product }: { product: Product }) {
  const primaryImage = product.images.find((img) => img.isPrimary) ?? product.images[0];

  return (
    <SmartLink
      href={`/products/${product.slug}`}
      className="relative z-0 -mt-4 aspect-square w-full items-center overflow-hidden block"
    >
      <div className="absolute top-6 right-1.5 z-10 flex gap-0.5 rounded-full bg-brand-pink/20 px-1 py-0.5 backdrop-blur-sm" aria-hidden="true">
        {product.images.slice(0, 4).map((_, i) => (
          <div key={i} className={clsx("relative h-2 w-2 rounded-sm", i === 0 ? "bg-brand-pink" : "bg-brand-black/25")}>
            <div className={clsx("absolute top-0 left-0 h-1.5 w-1.5 rounded-sm", i === 0 ? "bg-brand-white/30" : "bg-brand-white/20")} />
          </div>
        ))}
      </div>

      {primaryImage ? (
        <Image
          src={primaryImage.url}
          alt={primaryImage.alt || product.name}
          fill
          sizes="(max-width: 640px) 50vw, 33vw"
          className={clsx(
            "absolute object-cover transition-transform duration-500",
            !product.inStock ? "opacity-50 grayscale" : "group-active:scale-105",
          )}
          draggable={false}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center opacity-20">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} className="h-8 w-8">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
          </svg>
        </div>
      )}
    </SmartLink>
  );
}
