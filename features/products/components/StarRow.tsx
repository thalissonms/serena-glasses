/**
 * Component: StarRow — linha visual de 5 estrelas para exibição de notas de avaliações.
 *
 * Preenche estrelas até `count` em amarelo Y2K e as demais em neutro translúcido.
 *
 * Usado em: ProductReviews e ReviewsOverlayList.
 */
import { Star } from "lucide-react";

export function StarRow({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={14}
          className={
            i < count
              ? "fill-brand-yellow text-brand-yellow"
              : "fill-brand-black/15 text-brand-black/15 dark:fill-brand-white/15 dark:text-brand-white/15"
          }
        />
      ))}
    </div>
  );
}
