"use client";
/**
 * Drawer/overlay mobile de avaliações reais aprovadas de um produto via API pública.
 */

import { useEffect, useRef, useState } from "react";
import { m, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useReviewsOverlay } from "@features/products/store/reviewsOverlay.store";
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
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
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
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={close}
            aria-hidden="true"
          />

          <m.div
            key="sheet"
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="reviews-overlay-title"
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
            className="fixed inset-x-0 bottom-0 z-50 flex flex-col bg-white dark:bg-[#1a1a1a] rounded-t-2xl max-h-[90vh] border-t-2 border-black dark:border-brand-pink touch-none"
          >
            <div className="flex justify-center pt-3 pb-1 shrink-0 cursor-grab active:cursor-grabbing">
              <div className="w-12 h-1.5 bg-brand-pink/40 rounded-full" />
            </div>

            <div className="flex items-center justify-between px-5 py-3 border-b border-dashed border-brand-pink/20 shrink-0">
              <h2
                id="reviews-overlay-title"
                className="font-poppins font-black text-base uppercase tracking-wide text-black dark:text-white"
              >
                {t("feed.reviewsTitle")} ✦
              </h2>
              <button
                type="button"
                onClick={close}
                aria-label={t("feed.reviewsClose")}
                className="p-1.5 text-gray-400 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {productName && (
              <p className="px-5 pt-3 pb-1 font-poppins text-sm text-gray-500 dark:text-gray-400 shrink-0">
                {productName}
              </p>
            )}

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 touch-auto">
              <ReviewsOverlayList t={t} reviews={reviews} loading={loading} />
            </div>

            <div className="px-5 py-4 border-t-2 border-black dark:border-brand-pink shrink-0">
              <button
                type="button"
                onClick={close}
                className="w-full font-poppins font-bold text-sm uppercase tracking-wider text-black dark:text-white border-2 border-black dark:border-brand-pink py-3 shadow-[4px_4px_0_#FF00B6] hover:shadow-[6px_6px_0_#FF00B6] hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                {t("feed.reviewsClose")}
              </button>
            </div>
          </m.div>
        </>
      )}
    </AnimatePresence>
  );
}
