"use client";
/**
 * Component: ReviewsOverlayList — lista de avaliações públicas no drawer mobile Y2K.
 *
 * Exibe skeletons durante o carregamento, estado vazio e cartões chanfrados com estrelas
 * amarelas e selo de verificação consistente com ProductReviews.
 *
 * Usado em: ReviewsOverlay.
 */
import type { TFunction } from "i18next";
import { Y2KPanel } from "@shared/components/ui/Y2KPanel";
import type { ReviewItem } from "./ProductReviews";
import { StarRow } from "./StarRow";

export function ReviewsOverlayList({
  t,
  reviews,
  loading,
}: {
  t: TFunction<"products">;
  reviews: ReviewItem[];
  loading: boolean;
}) {
  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-md border-2 border-brand-black/15 bg-brand-light-surface-0 dark:border-brand-pink/20 dark:bg-brand-dark-surface-0"
          />
        ))}
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <p className="rounded-md border-2 border-dashed border-brand-pink/35 bg-brand-light-surface-0/60 p-6 text-center font-inter text-sm text-brand-black/65 dark:bg-brand-dark-surface-0/60 dark:text-brand-white/70">
        {t("description.reviews.empty")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {reviews.map((review, i) => (
        <Y2KPanel
          key={`${review.name}-${i}`}
          size="mobile"
          className="gap-2 bg-brand-light-surface-0 p-3.5 dark:bg-brand-dark-surface-0"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 border-brand-black/75 bg-brand-pink/20 dark:border-brand-pink/60">
                <span className="font-mono text-xs font-black text-brand-pink dark:text-brand-pink-light">
                  {review.name[0]?.toUpperCase() ?? "★"}
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="truncate font-mono text-xs font-black tracking-wide text-brand-black uppercase dark:text-brand-white">
                    {review.name}
                  </span>
                  {review.verified && (
                    <span className="rounded-sm border border-brand-black/75 bg-brand-blue px-1.5 py-0.5 font-mono text-[10px] font-black text-brand-black uppercase">
                      {t("description.reviews.verified")}
                    </span>
                  )}
                </div>
                <p className="font-inter text-[11px] text-brand-black/55 dark:text-brand-white/55">
                  {[review.city, review.date].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>
            <StarRow count={review.stars} />
          </div>
          {review.text && (
            <p className="border-l-4 border-brand-pink pl-3 font-inter text-sm leading-relaxed text-brand-black/80 dark:text-brand-white/80">
              {review.text}
            </p>
          )}
        </Y2KPanel>
      ))}
    </div>
  );
}
