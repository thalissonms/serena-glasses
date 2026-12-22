"use client";
/**
 * Component: ProductActionsMobile — barra fixa inferior de ações no produto mobile Y2K.
 *
 * Replica os botões glossy chanfrados de ProductCardMobileActions com contador do carrinho,
 * atalho para avaliações e CTA principal via Y2KButton.
 *
 * Usado em: ProductMobileContent.
 */
import clsx from "clsx";
import { Check, MessageCircle, ShoppingCart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAddToCart } from "@features/cart/hooks/useAddToCart";
import { useCartStore } from "@features/cart/store/cart.store";
import { useReviewsOverlay } from "@features/products/store/reviewsOverlay.store";
import type { Product } from "@features/products/types/product.types";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { useMounted } from "@shared/hooks/useMounted";
import { ProductBadgeY2K } from "../ProductBadge";

interface ProductActionsProps {
  product: Product;
  selectedColorIndex: number;
}

const ProductActionsMobile = ({
  product,
  selectedColorIndex,
}: ProductActionsProps) => {
  const { t } = useTranslation("products");
  const mounted = useMounted();
  const { inStock, added, addToCart, buyNow } = useAddToCart(
    product,
    selectedColorIndex,
  );
  const openReviews = useReviewsOverlay((s) => s.openFor);

  const itemCount = useCartStore((state) =>
    state.items.reduce((sum, i) => sum + i.quantity, 0),
  );

  const showCartBadge = mounted && itemCount > 0;

  if (!inStock) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <ProductBadgeY2K variant="soldOut">{t("card.soldOut")}</ProductBadgeY2K>
      </div>
    );
  }

  return (
    <div className="grid h-full grid-cols-[52px_52px_1fr] items-center gap-2">
      <button
        type="button"
        onClick={addToCart}
        aria-label={t("page.addToCartAria", { name: product.name })}
        aria-live="polite"
        className={clsx(
          "group relative isolate flex h-full w-full cursor-pointer items-center justify-center rounded-md border-2 border-brand-black transition-all duration-200 active:translate-y-0.5 dark:border-brand-black/40",
          added
            ? "bg-brand-success text-brand-black"
            : "bg-brand-pink/90 text-brand-white hover:bg-brand-pink dark:border-brand-pink/80 dark:bg-brand-dark-surface-2 dark:text-brand-pink-light dark:hover:bg-brand-purple/40",
        )}
      >
        {!added && showCartBadge && (
          <span className="absolute -top-2 -right-2 z-20 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-brand-black bg-brand-blue px-1 font-mono text-[10px] font-black text-brand-black shadow-[1px_1px_0px] shadow-brand-black dark:bg-brand-pink dark:text-brand-white">
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        )}
        <span className="relative z-10 flex items-center justify-center">
          {added ? (
            <Check size={22} strokeWidth={3} aria-hidden="true" />
          ) : (
            <ShoppingCart size={22} strokeWidth={2.5} aria-hidden="true" />
          )}
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-0 h-[75%] w-[94%] rounded-t-sm rounded-br-lg bg-brand-white/30"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 rounded-sm border border-t-brand-black/20 border-r-brand-black/40 border-b-brand-black/20 border-l-brand-black/40"
        />
      </button>

      <button
        type="button"
        aria-label={`${t("feed.actionComment")} ${product.name}`}
        onClick={() => openReviews(product.id, product.name)}
        className="group relative isolate flex h-full w-full cursor-pointer items-center justify-center rounded-md border-2 border-brand-black bg-brand-pink/90 text-brand-white transition-all duration-200 hover:bg-brand-pink active:translate-y-0.5 dark:border-brand-pink/80 dark:bg-brand-dark-surface-2 dark:text-brand-pink-light dark:hover:bg-brand-purple/40"
      >
        <MessageCircle size={22} strokeWidth={2.5} className="relative z-10" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-0 h-[75%] w-[94%] rounded-t-sm rounded-br-lg bg-brand-white/30"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 rounded-sm border border-t-brand-black/20 border-r-brand-black/40 border-b-brand-black/20 border-l-brand-black/40"
        />
      </button>

      <Y2KButton
        variant="primary"
        size="default"
        fullWidth
        onClick={buyNow}
        ariaLabel={t("page.buyNowAria", { name: product.name })}
        className="h-full"
      >
        {t("page.buyNow")}
      </Y2KButton>
    </div>
  );
};

export default ProductActionsMobile;
