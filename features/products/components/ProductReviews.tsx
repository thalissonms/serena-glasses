"use client";
/**
 * Component: ProductReviews — seção de avaliações aprovadas do produto no tema Y2K.
 *
 * Renderiza média geral no cabeçalho glossy de Y2KPanel e cartões individuais chanfrados
 * com selo de compra verificada e estado vazio coerente.
 *
 * Usado em: ProductDescription.
 */
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import type { ReviewItem } from "@features/reviews/types/review.types";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { StarRow } from "./StarRow";

export type { ReviewItem };

interface ProductReviewsProps {
  reviews: ReviewItem[];
}

export default function ProductReviews({ reviews }: ProductReviewsProps) {
  const { t } = useTranslation("products");
  const hasReviews = reviews.length > 0;
  const avgStars = hasReviews
    ? (reviews.reduce((a, r) => a + r.stars, 0) / reviews.length).toFixed(1)
    : "–";

  return (
    <Y2KPanel>
      <Y2KPanelHeader
        left={
          <h3 className={Y2K_PANEL_TITLE_CLASS}>
            {t("description.reviews.title")}
          </h3>
        }
        right={
          hasReviews ? (
            <div className="flex flex-col justify-center items-center gap-1.5 rounded-md border-2 border-brand-black/75 bg-brand-light-surface-0 px-2.5 py-1 shadow-[2px_2px_0px] shadow-brand-purple/40 dark:bg-brand-dark-surface-2">
              <span className="font-mono text-[10px] font-bold text-brand-black/70 uppercase dark:text-brand-white/75">
                {t("description.reviews.count", { count: (reviews.length < 99 ? reviews.length : "99+") })}
              </span>
              <span className="font-mono text-sm font-black text-brand-pink dark:text-brand-yellow">
                <StarRow count={parseInt(avgStars)} />
              </span>
            </div>
          ) : undefined
        }
      />

      <div className="p-4 md:p-5">
        {!hasReviews ? (
          <p className="rounded-md border-2 border-dashed border-brand-pink/35 bg-brand-light-surface-0/60 p-6 text-center font-inter text-sm text-brand-black/65 dark:bg-brand-dark-surface-0/60 dark:text-brand-white/70">
            {t("description.reviews.empty")}
          </p>
        ) : (
          <div
            className={clsx(
              "grid gap-4",
              reviews.length === 1
                ? "max-w-xl grid-cols-1"
                : reviews.length === 2
                  ? "grid-cols-1 md:grid-cols-2"
                  : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
            )}
          >
            {reviews.map((review, i) => (
              <Y2KPanel
                key={`${review.name}-${review.date}-${i}`}
                size="mobile"
                className={clsx(
                  "gap-3 border-2 border-brand-black bg-brand-light-surface-1 p-4 dark:border-brand-purple",
                  i === 0 && "md:col-span-2 lg:col-span-1",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-poppins text-sm font-black tracking-wide text-brand-black uppercase dark:text-brand-white">
                      {review.name}
                    </p>
                    <p className="font-inter text-xs text-brand-black/55 dark:text-brand-white/55">
                      {[review.city, review.date].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  {review.verified && (
                    <span className="shrink-0 rounded-sm border-2 border-brand-black/75 bg-brand-blue px-2 py-0.5 font-mono text-[10px] font-black tracking-wider text-brand-black uppercase">
                      {t("description.reviews.verified")}
                    </span>
                  )}
                </div>

                <StarRow count={review.stars} />

                {review.text && (
                  <p className="border-l-4 border-brand-pink pl-3 font-inter text-sm leading-relaxed text-brand-black/80 dark:text-brand-white/80">
                    {review.text}
                  </p>
                )}
              </Y2KPanel>
            ))}
          </div>
        )}
      </div>
    </Y2KPanel>
  );
}
