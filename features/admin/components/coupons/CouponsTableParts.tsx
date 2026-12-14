/**
 * Component: CouponsTableParts — badges, formatação, paginação e modal de desativação de cupons.
 */
"use client";

import { DollarSign, Percent, Truck } from "lucide-react";
import { Button } from "@features/admin/components/primitives/Button";
import type { CouponRow } from "@features/coupons/types/coupon.types";

export function isExpired(c: CouponRow): boolean {
  return Boolean(c.valid_until && new Date(c.valid_until) < new Date());
}

export function formatDiscount(c: CouponRow): string {
  if (c.discount_type === "percentage") return `${c.discount_value}%`;
  if (c.discount_type === "fixed") {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
      c.discount_value / 100,
    );
  }
  return "Frete grátis";
}

export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" });
}

export function DiscountTypeBadge({ type }: { type: CouponRow["discount_type"] }) {
  if (type === "percentage") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] border border-brand-pink/30 bg-brand-pink/8 text-brand-pink">
        <Percent size={7} /> PERCENT
      </span>
    );
  }
  if (type === "fixed") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] border border-brand-pink/30 bg-brand-pink/8 text-brand-pink">
        <DollarSign size={7} /> FIXO
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] border border-emerald-500/30 bg-emerald-500/8 text-emerald-400">
      <Truck size={7} /> FRETE
    </span>
  );
}

export function CouponsPaginationBar({
  totalFiltered,
  page,
  pages,
  onPageChange,
}: {
  totalFiltered: number;
  page: number;
  pages: number;
  onPageChange: (p: number) => void;
}) {
  if (pages <= 1) return null;

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-white/5 bg-white/1">
      <span className="font-mono text-[11px] text-white/20">
        {`// ${totalFiltered} cupons · página ${page} de ${pages}`}
      </span>
      <div className="flex gap-1">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="px-3 py-1 font-mono text-[11px] text-white/30 border border-white/5 disabled:opacity-30"
        >
          ←
        </button>
        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`px-3 py-1 font-mono text-[11px] border ${
              p === page ? "text-brand-pink border-brand-pink/40 bg-brand-pink/8" : "text-white/30 border-white/5"
            }`}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(Math.min(pages, page + 1))}
          disabled={page === pages}
          className="px-3 py-1 font-mono text-[11px] text-white/30 border border-white/5 disabled:opacity-30"
        >
          →
        </button>
      </div>
    </div>
  );
}

export function CouponSoftDeleteModal({
  couponId,
  onClose,
  onConfirm,
}: {
  couponId: string | null;
  onClose: () => void;
  onConfirm: (id: string) => void;
}) {
  if (!couponId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75">
      <div className="bg-[#111] border border-white/10 shadow-[4px_4px_0_var(--brand-pink)] p-6 w-96">
        <h3 className="font-mono text-[13px] uppercase tracking-widest text-red-400 mb-3">Desativar cupom</h3>
        <p className="font-poppins text-base text-white/70 mb-5">
          O cupom será desativado (soft delete). O histórico de usos é preservado.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="ghost" size="sm" onClick={onClose}>Cancelar</Button>
          <Button variant="danger" size="sm" onClick={() => onConfirm(couponId)}>Desativar</Button>
        </div>
      </div>
    </div>
  );
}
