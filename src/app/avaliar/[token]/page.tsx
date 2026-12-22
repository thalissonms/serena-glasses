/**
 * Página: /avaliar/[token] — página pública de avaliação pós-entrega no tema Y2K.
 *
 * Server Component que valida o token via getReviewByToken e renderiza o formulário ou
 * estados de enviado/expirado dentro de Y2KPanel sobre o canvas em grade da vitrine.
 *
 * Usado em: link enviado por e-mail após entrega do pedido.
 */
import Image from "next/image";
import { notFound } from "next/navigation";
import { ReviewFormClient } from "@features/reviews/components/ReviewFormClient";
import {
  ReviewExpiredState,
  ReviewSubmittedState,
} from "@features/reviews/components/ReviewStates";
import { getReviewByToken } from "@features/reviews/services/reviewToken.service";
import Logo from "@shared/components/layout/Logos/Logo";
import { Y2K_PANEL_TITLE_CLASS, Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import i18n from "@i18n/i18n";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ token: string }>;
}

export default async function ReviewPage({ params }: Props) {
  const { token } = await params;
  const review = await getReviewByToken(token);

  if (!review) notFound();

  const expired =
    review.review_token_expires_at &&
    new Date(review.review_token_expires_at) < new Date();

  const alreadySubmitted = Boolean(review.review_submitted_at);
  const product = review.products;
  const images = [...(product?.product_images ?? [])];
  const thumb =
    images.sort((a, b) => (a.position ?? 99) - (b.position ?? 99))[0]?.url ?? null;

  const purchasedAt = review.purchased_at
    ? new Date(review.purchased_at).toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <div className="bg-grid flex min-h-screen w-full items-center justify-center bg-brand-light-surface-0 px-4 py-12 text-brand-black transition-colors dark:bg-brand-dark-surface-0 dark:text-brand-white">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center gap-2">
          <Logo className="w-40 text-brand-pink dark:text-brand-pink-light" />
          <div className="flex items-center justify-center gap-2" aria-hidden="true">
            <div className="h-0.5 w-10 bg-brand-pink/50 dark:bg-brand-pink-light/40" />
            <span className="text-sm text-brand-pink/70 dark:text-brand-pink-light/60">✦</span>
            <div className="h-0.5 w-10 bg-brand-pink/50 dark:bg-brand-pink-light/40" />
          </div>
        </div>

        <Y2KPanel>
          <Y2KPanelHeader
            left={
              <span className={Y2K_PANEL_TITLE_CLASS}>
                {i18n.t("general:siteTitle")}
              </span>
            }
          />

          <div className="p-6 md:p-7">
            {alreadySubmitted ? (
              <ReviewSubmittedState name={review.author_name} />
            ) : expired ? (
              <ReviewExpiredState />
            ) : (
              <>
                <div className="mb-6 flex items-center gap-4 rounded-md border-2 border-brand-black/75 bg-brand-light-surface-0 p-3 shadow-[2px_2px_0px] shadow-brand-purple/40 dark:border-brand-pink/60 dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/40">
                  {thumb && (
                    <Image
                      src={thumb}
                      alt={product?.name ?? ""}
                      width={64}
                      height={64}
                      className="h-16 w-16 shrink-0 rounded-sm border-2 border-brand-black/75 object-cover dark:border-brand-pink/60"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate font-poppins text-sm font-black tracking-wider text-brand-black uppercase dark:text-brand-white">
                      {product?.name ?? i18n.t("general:reviewPage.defaultProduct")}
                    </p>
                    {review.author_name && (
                      <p className="mt-0.5 font-inter text-xs text-brand-black/65 dark:text-brand-white/70">
                        {review.author_name}
                      </p>
                    )}
                    {(review.city || purchasedAt) && (
                      <p className="mt-0.5 font-mono text-[11px] text-brand-black/50 dark:text-brand-white/55">
                        {[review.city, purchasedAt].filter(Boolean).join(" · ")}
                      </p>
                    )}
                  </div>
                </div>

                <ReviewFormClient
                  reviewId={review.id}
                  token={token}
                  productName={product?.name ?? i18n.t("general:reviewPage.defaultProduct")}
                />
              </>
            )}
          </div>
        </Y2KPanel>
      </div>
    </div>
  );
}
