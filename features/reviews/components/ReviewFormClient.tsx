"use client";
/**
 * Component: ReviewFormClient — formulário interativo de avaliação pós-entrega no tema Y2K.
 *
 * Oferece seleção acessível de estrelas, comentário com limite de caracteres e envio via
 * API pública utilizando inputCls e Y2KButton.
 *
 * Usado em: src/app/avaliar/[token]/page.tsx.
 */
import { useState } from "react";
import { Star } from "lucide-react";
import { useTranslation } from "react-i18next";
import { inputCls } from "@shared/components/forms/inputs/_shared";
import { Y2KButton } from "@shared/components/ui/Y2KButton";

type RatingLevel = 1 | 2 | 3 | 4 | 5;

const RATING_LEVEL_KEYS = {
  1: "reviewPage.form.ratingLevels.1",
  2: "reviewPage.form.ratingLevels.2",
  3: "reviewPage.form.ratingLevels.3",
  4: "reviewPage.form.ratingLevels.4",
  5: "reviewPage.form.ratingLevels.5",
} as const satisfies Record<RatingLevel, `reviewPage.form.ratingLevels.${RatingLevel}`>;

function isRatingLevel(value: number): value is RatingLevel {
  return value >= 1 && value <= 5 && Number.isInteger(value);
}

interface Props {
  reviewId: string;
  token: string;
  productName: string;
}

export function ReviewFormClient({ reviewId, token, productName }: Props) {
  const { t } = useTranslation("general");
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const MAX_CHARS = 400;
  const remaining = MAX_CHARS - comment.length;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      setError(t("reviewPage.form.selectRatingError"));
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/review/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId, token, rating, comment }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError((data as { error?: string }).error ?? t("reviewPage.form.submitError"));
        return;
      }

      setSubmitted(true);
    } catch {
      setError(t("reviewPage.form.connectionError"));
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center py-4 text-center">
        <div className="mb-3 font-jocham text-5xl text-brand-yellow text-shadow-[2px_2px_0px] text-shadow-brand-pink">
          ★
        </div>
        <h2 className="mb-2 font-poppins text-xl font-black text-brand-black uppercase dark:text-brand-white">
          {t("reviewPage.form.submittedTitle")}
        </h2>
        <p className="mb-6 font-inter text-sm leading-relaxed text-brand-black/70 dark:text-brand-white/75">
          {t("reviewPage.form.submittedDesc", { product: productName })}
        </p>
        <Y2KButton href="/" variant="ghost" size="default">
          {t("actions.continueShopping")}
        </Y2KButton>
      </div>
    );
  }

  return (
    <>
      <p className="mb-5 font-poppins text-sm font-semibold text-brand-black/80 dark:text-brand-white/85">
        {t("reviewPage.promptExperience")}
      </p>
      <form onSubmit={handleSubmit} className="space-y-5">
        <fieldset>
          <legend className="mb-2.5 block font-mono text-xs font-black tracking-widest text-brand-black/70 uppercase dark:text-brand-pink-light">
            {t("reviewPage.form.ratingLabel")}
          </legend>
          <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={t("reviewPage.form.ratingLabel")}>
            {[1, 2, 3, 4, 5].map((s) => {
              const active = s <= (hovered || rating);
              return (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={rating === s}
                  onMouseEnter={() => setHovered(s)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => setRating(s)}
                  className="cursor-pointer transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-pink"
                  aria-label={t("reviewPage.form.starAria", { count: s })}
                >
                  <Star
                    size={34}
                    className={
                      active
                        ? "fill-brand-yellow text-brand-yellow"
                        : "fill-brand-black/15 text-brand-black/15 dark:fill-brand-white/15 dark:text-brand-white/15"
                    }
                  />
                </button>
              );
            })}
            {isRatingLevel(rating) && (
              <span className="ml-1 font-mono text-xs font-black text-brand-pink uppercase dark:text-brand-pink-light">
                {t(RATING_LEVEL_KEYS[rating])}
              </span>
            )}
          </div>
        </fieldset>

        <div>
          <label
            htmlFor="review-comment"
            className="mb-2 block font-mono text-xs font-black tracking-widest text-brand-black/70 uppercase dark:text-brand-pink-light"
          >
            {t("reviewPage.form.commentLabel")}{" "}
            <span className="font-normal text-brand-black/45 dark:text-brand-white/45">
              {t("reviewPage.form.optional")}
            </span>
          </label>
          <textarea
            id="review-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value.slice(0, MAX_CHARS))}
            placeholder={t("reviewPage.form.commentPlaceholder")}
            rows={4}
            className={inputCls(error ?? undefined, "resize-none")}
          />
          <p
            className={`mt-1 text-right font-mono text-xs ${
              remaining < 50
                ? "font-bold text-brand-pink dark:text-brand-pink-light"
                : "text-brand-black/45 dark:text-brand-white/45"
            }`}
          >
            {t("reviewPage.form.charsRemaining", { count: remaining })}
          </p>
        </div>

        {error && (
          <p className="rounded-md border-2 border-brand-danger bg-brand-danger/10 px-3 py-2 font-inter text-xs font-semibold text-brand-danger">
            {error}
          </p>
        )}

        <Y2KButton
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={submitting}
          disabled={submitting || rating === 0}
        >
          {submitting ? t("status.sending") : t("reviewPage.form.submit")}
        </Y2KButton>
      </form>
    </>
  );
}
