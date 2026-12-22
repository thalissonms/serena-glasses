"use client";
/**
 * Component: ReviewsOverlay — drawer mobile de avaliações reais aprovadas no tema Y2K.
 *
 * Busca avaliações públicas via API com cancelamento por AbortController, permite arrastar
 * para fechar ou pressionar ESC e utiliza primitivos Y2K da vitrine.
 *
 * Usado em: StorefrontOverlays.
 */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useReviewsOverlay } from "@features/products/store/reviewsOverlay.store";
import ButtonIconY2K from "@shared/components/ui/ButtonIconY2K";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2K_PANEL_TITLE_MOBILE_CLASS, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import type { ReviewItem } from "./ProductReviews";
import { ReviewsOverlayList } from "./ReviewsOverlayList";

export function ReviewsOverlay() {
  const { t } = useTranslation("products");
  const { open, productId, productName, close } = useReviewsOverlay();
  const sheetRef = useRef<HTMLDivElement>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !productId) {
      setReviews([]);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    fetch(`/api/products/${encodeURIComponent(productId)}/reviews`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : { reviews: [] }))
      .then((data: { reviews?: ReviewItem[] }) => {
        if (!controller.signal.aborted) setReviews(data.reviews ?? []);
      })
      .catch(() => {
        if (!controller.signal.aborted) setReviews([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [open, productId]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, close]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <m.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-100 bg-brand-black/65"
            onClick={close}
            aria-hidden="true"
          />

          <m.div
            key="sheet"
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="reviews-overlay-title"
            data-nested-dialog="true"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 500) close();
            }}
            className="fixed inset-x-0 bottom-0 z-101 flex max-h-[90vh] touch-none flex-col rounded-t-lg border-t-4 border-brand-black/80 bg-brand-light-surface-2 dark:border-brand-pink/80 dark:bg-brand-dark-surface-1"
          >
            <div className="flex shrink-0 cursor-grab justify-center pt-2.5 pb-1 active:cursor-grabbing">
              <div className="h-1.5 w-12 rounded-full bg-brand-pink/50" />
            </div>

            <div className="shrink-0">
              <Y2KPanelHeader
                size="mobile"
                left={
                  <h2 id="reviews-overlay-title" className={Y2K_PANEL_TITLE_MOBILE_CLASS}>
                    {t("feed.reviewsTitle")} ✦
                  </h2>
                }
                right={
                  <ButtonIconY2K
                    icon={X}
                    variant="sm"
                    onClick={close}
                    label={t("feed.reviewsClose")}
                  />
                }
              />
            </div>

            {productName && (
              <p className="shrink-0 px-4 pt-1 pb-1 font-mono text-xs font-bold tracking-wider text-brand-black/65 uppercase dark:text-brand-pink-light">
                {productName}
              </p>
            )}

            <div className="flex-1 touch-auto overflow-y-auto overscroll-contain px-3 py-3">
              <ReviewsOverlayList t={t} reviews={reviews} loading={loading} />
            </div>

            <div className="shrink-0 border-t-2 border-brand-black/75 px-3 py-3 dark:border-brand-pink/60">
              <Y2KButton variant="ghost" size="default" fullWidth onClick={close}>
                {t("feed.reviewsClose")}
              </Y2KButton>
            </div>
          </m.div>
        </>
      )}
    </AnimatePresence>
  );
}
