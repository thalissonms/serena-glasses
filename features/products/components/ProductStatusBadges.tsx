"use client";
/**
 * Component: ProductStatusBadges — selos Y2K de status (novo, outlet, desconto, esgotado).
 *
 * Centraliza a renderização condicional dos selos de produto em cabeçalhos desktop e modal.
 *
 * Usado em: ProductInfo e ProductModal.
 */
import { useTranslation } from "react-i18next";
import type { Product } from "@features/products/types/product.types";
import { discountPercentage } from "@features/products/utils/formatPrice";
import { ProductBadgeY2K } from "./ProductBadge";

export function hasProductStatusBadges(product: Product): boolean {
  return Boolean(
    product.isNew ||
      product.isOutlet ||
      (product.isOnSale && product.compareAtPrice) ||
      !product.inStock,
  );
}

export function ProductStatusBadges({
  product,
  size = "mobile",
}: {
  product: Product;
  size?: "default" | "mobile";
}) {
  const { t } = useTranslation("products");

  return (
    <div className="flex flex-wrap items-center gap-1">
      {product.isNew && (
        <ProductBadgeY2K variant="new" size={size}>
          {t("card.newBadge")}
        </ProductBadgeY2K>
      )}
      {product.isOutlet && (
        <ProductBadgeY2K variant="outlet" size={size}>
          {t("card.outletBadge")}
        </ProductBadgeY2K>
      )}
      {product.isOnSale && product.compareAtPrice && (
        <ProductBadgeY2K variant="sale" size={size}>
          -{discountPercentage(product.price, product.compareAtPrice)}%
        </ProductBadgeY2K>
      )}
      {!product.inStock && (
        <ProductBadgeY2K variant="soldOut" size={size}>
          {t("card.soldOut")}
        </ProductBadgeY2K>
      )}
    </div>
  );
}
