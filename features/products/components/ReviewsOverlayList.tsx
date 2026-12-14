"use client";
/**
 * Lista renderizada e classificação por estrelas das avaliações públicas no overlay mobile.
 */

import { Star } from "lucide-react";
import type { TFunction } from "i18next";
import type { ReviewItem } from "./ProductReviews";

function StarRow({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={14}
          className={
            i < count
              ? "fill-brand-pink text-brand-pink"
              : "fill-gray-200 text-gray-200 dark:fill-gray-700 dark:text-gray-700"
          }
        />
      ))}
    </div>
  );
}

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
          <div key={i} className="h-24 bg-pink-50/40 dark:bg-brand-pink-bg-dark/40 animate-pulse" />
        ))}
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <p className="text-sm text-center text-gray-500 dark:text-gray-400 py-8">
        {t("description.reviews.empty")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {reviews.map((review, i) => (
        <div
          key={`${review.name}-${i}`}
          className="bg-pink-50/40 dark:bg-brand-pink-bg-dark/40 p-4 border-b border-dashed border-brand-pink/20"
        >
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-brand-pink/20 flex items-center justify-center shrink-0">
                <span className="font-poppins font-bold text-xs text-brand-pink">
                  {review.name[0]?.toUpperCase() ?? "★"}
                </span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-poppins font-bold text-sm text-black dark:text-white">
                    {review.name}
                  </span>
                  {review.verified && (
                    <span className="font-poppins text-[10px] uppercase bg-brand-blue text-black px-1.5 py-0.5">
                      {t("description.reviews.verified")}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-400 font-inter">
                  {[review.city, review.date].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>
            <StarRow count={review.stars} />
          </div>
          {review.text && (
            <p className="text-sm text-gray-700 dark:text-gray-300 font-inter leading-relaxed border-l-4 border-brand-pink/40 pl-3">
              {review.text}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
