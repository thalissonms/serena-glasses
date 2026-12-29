"use client";
/**
 * Component: ProductModal — modal desktop de visualização rápida de produto no tema Y2K.
 *
 * Renderiza via portal em document.body com animação GPU leve, scroller opaco com .bg-grid,
 * pausa de animações de fundo via data-modal-open e fetch lazy de avaliações via React Query.
 *
 * Usado em: StorefrontOverlays (montagem única global na vitrine).
 */
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, m } from "framer-motion";
import { Expand, Share2, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useProductModal } from "@features/products/store/productModal.store";
import type { Product } from "@features/products/types/product.types";
import { Sublogo } from "@shared/components/layout/Logos/Sublogo";
import ButtonIconY2K from "@shared/components/ui/ButtonIconY2K";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { useMounted } from "@shared/hooks/useMounted";
import { getPrimaryTag } from "../../utils/getPrimaryTag";
import ProductActions from "../ProductActions";
import ProductPageContent from "../ProductPageContent";
import type { ReviewItem } from "../ProductReviews";

const PRODUCT_REVIEWS_KEY = "product-reviews";

function ProductModalDialog({
  product,
  reviews,
  onClose,
}: {
  product: Product;
  reviews: ReviewItem[];
  onClose: () => void;
}) {
  const { i18n, t } = useTranslation(["products", "general"]);

  const initialColor = useMemo(() => {
    const unique = product.variants.filter(
      (v, i, arr) => arr.findIndex((x) => x.color.slug === v.color.slug) === i,
    );
    const idx = unique.findIndex((v) => v.inStock);
    return idx >= 0 ? idx : 0;
  }, [product.variants]);

  const [selectedColor, setSelectedColor] = useState(initialColor);

  function expandModal() {
    window.location.assign(`/products/${product.slug}`);
  }

  async function share() {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? window.location.origin;
    const url = `${baseUrl}/products/${product.slug}`;
    const { smartShare } = await import("@shared/utils/smartShare");
    await smartShare(url, product.name);
  }

  return (
    <m.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, y: 8 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="flex h-[calc(100vh-16px)] w-full max-w-[96vw] flex-col overflow-hidden rounded-lg border-4 border-brand-black/75 bg-brand-light-surface-0 shadow-[6px_6px_0px] shadow-brand-purple md:h-[calc(100vh-32px)] dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/90"
    >
      <div className="shrink-0 border-b-4 border-brand-black/75 bg-brand-light-surface-2 dark:bg-brand-dark-surface-1">
        <Y2KPanelHeader
          size="mobile"
          left={
            <div className="flex min-w-0 items-center gap-2.5 pl-2">
              <Sublogo className="h-8 w-8 shrink-0 text-brand-black/80" />
              <div className="w-full flex items-center justify-center text-center">
                <span
                  id="product-modal-title"
                  className={`truncate text-shadow-md text-shadow-brand-light-surface-1/20 dark:text-shadow-brand-purple/50 ${Y2K_PANEL_TITLE_CLASS}`}
                >
                  {product.name} · {getPrimaryTag(product, i18n.language)}
                </span>
              </div>
            </div>
          }
          right={
            <div className="flex items-center gap-1.5">
              <ButtonIconY2K
                variant="sm"
                icon={Share2}
                onClick={share}
                label={`${t("feed.actionShare")} ${product.name}`}
              />
              <ButtonIconY2K
                variant="sm"
                icon={Expand}
                onClick={expandModal}
                label={t("feed.actionExpand")}
              />
              <ButtonIconY2K
                variant="sm"
                icon={X}
                onClick={onClose}
                label={t("general:actions.close")}
              />
            </div>
          }
        />
      </div>

      <div className="bg-grid flex-1 overflow-y-auto overscroll-contain bg-brand-light-surface-0 dark:bg-brand-dark-surface-0">
        <ProductPageContent
          product={product}
          videoSrc={product.videoUrl}
          reviews={reviews}
          selectedColor={selectedColor}
          onColorChange={setSelectedColor}
          inModal
        />
      </div>

      <div className="shrink-0 border-t-4 border-brand-black/75 bg-brand-light-surface-2 px-5 py-3.5 lg:px-8 dark:border-brand-pink/75 dark:bg-brand-dark-surface-1">
        <ProductActions product={product} selectedColorIndex={selectedColor} />
      </div>
    </m.div>
  );
}

export default function ProductModal() {
  const mounted = useMounted();
  const { selectedProduct, closeModal } = useProductModal();

  const { data: reviews = [] } = useQuery<ReviewItem[]>({
    queryKey: [PRODUCT_REVIEWS_KEY, selectedProduct?.id],
    queryFn: async () => {
      if (!selectedProduct) return [];
      const res = await fetch(`/api/products/${encodeURIComponent(selectedProduct.id)}/reviews`);
      if (!res.ok) return [];
      const data = (await res.json()) as { reviews?: ReviewItem[] };
      return data.reviews ?? [];
    },
    enabled: Boolean(selectedProduct),
    staleTime: 60_000,
  });

  useEffect(() => {
    if (!selectedProduct) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.dataset.modalOpen = "true";
    return () => {
      document.body.style.overflow = previousOverflow;
      delete document.body.dataset.modalOpen;
    };
  }, [selectedProduct]);

  useEffect(() => {
    if (!selectedProduct) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeModal();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedProduct, closeModal]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {selectedProduct && (
        <m.div
          key="product-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-100 flex h-screen w-screen items-center justify-center bg-brand-black/65 p-2 md:p-4"
        >
          <ProductModalDialog
            key={selectedProduct.id}
            product={selectedProduct}
            reviews={reviews}
            onClose={closeModal}
          />
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}