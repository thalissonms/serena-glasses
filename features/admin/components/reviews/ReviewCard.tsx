"use client";
/**
 * Component: ReviewCard — card individual de moderação de avaliação ou convite pendente.
 *
 * Bloqueia aprovar/rejeitar quando review_submitted_at é nulo e destaca o status
 * aguardando cliente.
 *
 * Usado em: ReviewsListClient.
 */
import Image from "next/image";
import { CheckCircle, Clock, Star, Trash2, XCircle } from "lucide-react";
import { Badge } from "@features/admin/components/primitives/Badge";
import type { ReviewRow } from "@features/admin/components/reviews/ReviewsListClient";
import { fmtDate } from "@features/admin/utils/formatDate";

interface Props {
  review: ReviewRow;
  isLoading: boolean;
  onModerate: (id: string, status: "approved" | "rejected") => void;
  onRemove: (review: ReviewRow) => void;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={14}
          className={s <= rating ? "text-[#FFD700] fill-[#FFD700]" : "text-white/15"}
        />
      ))}
    </div>
  );
}

function ReviewStatusBadge({ review }: { review: ReviewRow }) {
  if (review.review_submitted_at === null) {
    return <Badge variant="pending" label="AGUARDANDO CLIENTE" />;
  }
  if (review.status === "approved") return <Badge variant="ready" label="Aprovado" />;
  if (review.status === "rejected") return <Badge variant="cancelled" label="Rejeitado" />;
  return <Badge variant="pending" label="Pendente" />;
}

export function ReviewCard({ review, isLoading, onModerate, onRemove }: Props) {
  const isInvite = review.review_submitted_at === null;
  const inviteTooltip = "Aguardando o cliente enviar a avaliação";

  return (
    <div
      className={`border bg-[#0a0a0a] p-4 shadow-[inset_1px_1px_0_rgba(255,255,255,0.03)] transition-colors ${
        isInvite
          ? "border-dashed border-white/15"
          : "border-white/5 hover:border-white/10"
      } ${isLoading ? "opacity-60" : ""}`}
    >
      <div className="flex items-start gap-4">
        <div className="relative shrink-0 w-12 h-12 border border-white/5 bg-[#0a0a0a] overflow-hidden">
          {review.product_thumb ? (
            <Image
              src={review.product_thumb}
              alt={review.product_name}
              fill
              sizes="48px"
              unoptimized
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="font-mono text-[10px] text-white/15">{"// IMG"}</span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-[12px] uppercase tracking-widest text-white/40">
                {`// ${review.product_name}`}
              </span>
              {isInvite ? (
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#FFD700]/70 uppercase tracking-wider">
                  <Clock size={12} />
                  Convite enviado — aguardando resposta do cliente
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <StarRating rating={review.rating} />
                  <span className="font-mono text-[11px] text-white/30">
                    {`// ${review.rating}/5`}
                  </span>
                </div>
              )}
            </div>
            <ReviewStatusBadge review={review} />
          </div>

          {!isInvite && review.comment && (
            <p className="font-mono text-[13px] text-white/55 mt-2 leading-relaxed line-clamp-3">
              &ldquo;{review.comment}&rdquo;
            </p>
          )}

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 mt-3 pt-3 border-t border-white/5 flex-wrap">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-mono text-[12px] text-white/40">
                {`// ${review.author_name}`}
              </span>
              {review.city && (
                <span className="font-mono text-[11px] text-white/25">{`// ${review.city}`}</span>
              )}
              {review.verified && (
                <span className="font-mono text-[10px] uppercase tracking-widest text-brand-pink/50">
                  {"// verificado"}
                </span>
              )}
              {(review.purchased_at || review.created_at) && (
                <span className="font-mono text-[11px] text-white/20">
                  {`// ${fmtDate(review.purchased_at ?? review.created_at)}`}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {isInvite && (
                <span className="font-mono text-[10px] uppercase tracking-widest text-white/25 mr-1">
                  {"// Cliente ainda não enviou"}
                </span>
              )}
              {review.status !== "approved" && (
                <button
                  type="button"
                  disabled={isLoading || isInvite}
                  title={isInvite ? inviteTooltip : "Aprovar avaliação"}
                  onClick={() => onModerate(review.id, "approved")}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-widest border transition-all border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <CheckCircle size={14} />
                  Aprovar
                </button>
              )}
              {review.status !== "rejected" && (
                <button
                  type="button"
                  disabled={isLoading || isInvite}
                  title={isInvite ? inviteTooltip : "Rejeitar avaliação"}
                  onClick={() => onModerate(review.id, "rejected")}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-widest border transition-all border-white/10 text-white/30 hover:text-red-400 hover:border-red-400/30 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <XCircle size={14} />
                  Rejeitar
                </button>
              )}
              <button
                type="button"
                disabled={isLoading}
                onClick={() => onRemove(review)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-widest border border-white/5 text-white/20 hover:text-red-500 hover:border-red-500/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Trash2 size={14} />
                Excluir
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
