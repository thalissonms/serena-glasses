"use client";
/**
 * Component: ProductActions — botões desktop de comprar agora e adicionar ao carrinho.
 *
 * Reutiliza Y2KButton glossy com variantes primary e secondary, feedback de item
 * adicionado e bloqueio automático quando a variante está esgotada.
 *
 * Usado em: ProductPageContent (página independente e modal rápido).
 */
import { Check, ShoppingCart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAddToCart } from "@features/cart/hooks/useAddToCart";
import type { Product } from "@features/products/types/product.types";
import { Y2KButton } from "@shared/components/ui/Y2KButton";

interface ProductActionsProps {
  product: Product;
  selectedColorIndex: number;
}

export default function ProductActions({
  product,
  selectedColorIndex,
}: ProductActionsProps) {
  const { t } = useTranslation("products");
  const { inStock, added, addToCart, buyNow } = useAddToCart(
    product,
    selectedColorIndex,
  );

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Y2KButton
        variant="secondary"
        size="lg"
        fullWidth
        onClick={addToCart}
        disabled={!inStock}
        ariaLabel={t("page.addToCartAria", { name: product.name })}
        className={added ? "bg-brand-success! text-brand-black! hover:bg-brand-success!" : undefined}
      >
        {added ? (
          <Check size={18} strokeWidth={3} aria-hidden="true" />
        ) : (
          <ShoppingCart size={18} strokeWidth={2.5} aria-hidden="true" />
        )}
        {added ? t("page.added").replace(/^✓\s*/, "") : t("page.addToCart")}
      </Y2KButton>

      <Y2KButton
        variant="primary"
        size="lg"
        fullWidth
        onClick={buyNow}
        disabled={!inStock}
        ariaLabel={t("page.buyNowAria", { name: product.name })}
      >
        {t("page.buyNow")}
      </Y2KButton>
    </div>
  );
}
