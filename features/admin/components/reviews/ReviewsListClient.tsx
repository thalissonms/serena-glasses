/**
 * Component: ReviewsListClient — lista e moderação de avaliações de clientes no admin.
 */
"use client";

import { useCallback, useMemo, useState } from "react";
import { MessageSquare, Search } from "lucide-react";
import { toast } from "sonner";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import { ReviewCard } from "@features/admin/components/reviews/ReviewCard";

export interface ReviewRow {
  id: string;
  product_id: string;
  product_name: string;
  product_thumb: string | null;
  author_name: string;
  rating: number;
  comment: string | null;
  status: string;
  verified: boolean | null;
  created_at: string | null;
  city: string | null;
  purchased_at: string | null;
}

type StatusFilter = "all" | "pending" | "approved" | "rejected";

const STATUS_CHIPS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "TODOS" },
  { value: "pending", label: "PENDENTE" },
  { value: "approved", label: "APROVADO" },
  { value: "rejected", label: "REJEITADO" },
];

export function ReviewsListClient({ reviews: initial }: { reviews: ReviewRow[] }) {
  const [reviews, setReviews] = useState(initial);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const lower = q.toLowerCase();
    return reviews.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.product_name.toLowerCase().includes(lower) ||
        r.author_name.toLowerCase().includes(lower) ||
        (r.comment ?? "").toLowerCase().includes(lower)
      );
    });
  }, [reviews, q, statusFilter]);

  const counts = useMemo(
    () => ({
      all: reviews.length,
      pending: reviews.filter((r) => r.status === "pending").length,
      approved: reviews.filter((r) => r.status === "approved").length,
      rejected: reviews.filter((r) => r.status === "rejected").length,
    }),
    [reviews],
  );

  const moderate = useCallback(async (id: string, status: "approved" | "rejected") => {
    setLoading(id + status);
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        toast.error("Erro ao moderar avaliação");
        return;
      }
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status, verified: status === "approved" ? true : r.verified } : r)),
      );
      toast.success(status === "approved" ? "Avaliação aprovada" : "Avaliação rejeitada");
    } catch {
      toast.error("Erro ao moderar avaliação");
    } finally {
      setLoading(null);
    }
  }, []);

  const remove = useCallback(async (id: string) => {
    if (!confirm("Excluir esta avaliação?")) return;
    setLoading(id + "delete");
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
      if (!res.ok) {
        toast.error("Erro ao excluir avaliação");
        return;
      }
      setReviews((prev) => prev.filter((r) => r.id !== id));
      toast.success("Avaliação excluída");
    } catch {
      toast.error("Erro ao excluir avaliação");
    } finally {
      setLoading(null);
    }
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <MessageSquare size={18} className="text-brand-pink" />
        <h1 className="font-poppins font-black text-2xl text-white tracking-wide">Avaliações</h1>
        <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/25 ml-1">{"// "}{reviews.length} total</span>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {STATUS_CHIPS.map((chip) => {
          const active = statusFilter === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              onClick={() => setStatusFilter(chip.value)}
              className={`flex items-center gap-2 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.25em] border transition-all ${
                active
                  ? "border-brand-pink/50 bg-brand-pink/8 text-brand-pink"
                  : "border-white/8 bg-transparent text-white/30 hover:text-white/50 hover:border-white/15"
              }`}
            >
              {chip.label}
              <span className={active ? "text-brand-pink" : "text-white/20"}>({counts[chip.value]})</span>
            </button>
          );
        })}

        <div className="relative ml-auto">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="BUSCAR..."
            className="pl-9 pr-4 py-2 bg-[#0a0a0a] border border-white/8 font-mono text-[13px] text-white/70 placeholder:text-white/20 focus:outline-none focus:border-brand-pink/40 transition-all w-48"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <AsciiEmpty message="Nenhuma avaliação encontrada" description={q ? "Tente outro termo de busca" : undefined} />
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filtered.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              isLoading={Boolean(loading?.startsWith(review.id))}
              onModerate={moderate}
              onRemove={remove}
            />
          ))}
        </div>
      )}

      <p className="font-mono text-[10px] text-white/12 text-center uppercase tracking-[0.3em]">
        {"// "}{filtered.length} / {reviews.length} avaliações
      </p>
    </div>
  );
}
