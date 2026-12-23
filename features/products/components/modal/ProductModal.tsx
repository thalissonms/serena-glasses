"use client";
/**
 * Component: ProductModal — modal desktop de visualização rápida de produto no tema Y2K.
 *
 * Renderiza via portal em document.body com animação GPU leve, scrim sólido, atalho ESC,
 * cabeçalho glossy chanfrado e busca lazy de avaliações aprovadas via React Query.
 *
 * Usado em: StorefrontOverlays (montagem única global na vitrine).
 */
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, m } from "framer-motion";
import { Expand, Share2, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useProductModal } from "@features/products/store/productModal.store";
import { Sublogo } from "@shared/components/layout/Logos/Sublogo";
import ButtonIconY2K from "@shared/components/ui/ButtonIconY2K";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { useMounted } from "@shared/hooks/useMounted";
import { getPrimaryTag } from "../../utils/getPrimaryTag";
import ProductPageContent from "../ProductPageContent";
import type { ReviewItem } from "../ProductReviews";

const PRODUCT_REVIEWS_KEY = "product-reviews";

export default function ProductModal() {
  const mounted = useMounted();
  const { selectedProduct, closeModal } = useProductModal();
  const { i18n, t } = useTranslation(["products", "general"]);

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

  function expandModal() {
    if (selectedProduct) {
      window.location.assign(`/products/${selectedProduct.slug}`);
    }
  }

  async function share() {
    if (!selectedProduct) return;
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? window.location.origin;
    const url = `${baseUrl}/products/${selectedProduct.slug}`;
    const { smartShare } = await import("@shared/utils/smartShare");
    await smartShare(url, selectedProduct.name);
  }

  useEffect(() => {
    if (!selectedProduct) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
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
          <m.div
            key={selectedProduct.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="bg-grid flex h-[calc(100vh-16px)] w-full max-w-[96vw] flex-col overflow-hidden rounded-lg border-4 border-brand-black/75 bg-brand-light-surface-0 shadow-[6px_6px_0px] shadow-brand-purple will-change-transform md:h-[calc(100vh-32px)] dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/90"
          >
            <div className="shrink-0 border-b-4 border-brand-black/75 bg-brand-light-surface-2 dark:bg-brand-dark-surface-1">
              <Y2KPanelHeader
                size="mobile"
                left={
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Sublogo className="h-7 w-7 shrink-0 text-brand-black/80" />
                    <span
                      id="product-modal-title"
                      className={`truncate ${Y2K_PANEL_TITLE_CLASS}`}
                    >
                      {selectedProduct.name} · {getPrimaryTag(selectedProduct, i18n.language)}
                    </span>
                  </div>
                }
                right={
                  <div className="flex items-center gap-1.5">
                    <ButtonIconY2K
                      variant="sm"
                      icon={Share2}
                      onClick={share}
                      label={`${t("feed.actionShare")} ${selectedProduct.name}`}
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
                      onClick={closeModal}
                      label={t("general:actions.close")}
                    />
                  </div>
                }
              />
            </div>

            <div className="flex-1 overflow-y-auto">
              <ProductPageContent
                key={selectedProduct.id}
                product={selectedProduct}
                videoSrc={selectedProduct.videoUrl}
                reviews={reviews}
                inModal
              />
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}