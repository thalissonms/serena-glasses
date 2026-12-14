/**
 * Component: CouponsTableSection — tabela de cupons, paginação e confirmação de soft delete.
 */
"use client";

import Link from "next/link";
import { Calendar, Pencil, Plus, Tag, Trash2, Users } from "lucide-react";
import type { CouponRow } from "@features/coupons/types/coupon.types";
import {
  CouponSoftDeleteModal,
  CouponsPaginationBar,
  DiscountTypeBadge,
  formatDate,
  formatDiscount,
  isExpired,
} from "@features/admin/components/coupons/CouponsTableParts";
import { Button } from "@features/admin/components/primitives/Button";

interface Props {
  paginated: CouponRow[];
  totalFiltered: number;
  page: number;
  pages: number;
  pendingToggles: Set<string>;
  confirmDelete: string | null;
  onPageChange: (p: number) => void;
  onToggleActive: (coupon: CouponRow) => void;
  onConfirmDelete: (id: string | null) => void;
  onDelete: (id: string) => void;
}

export function CouponsTableSection({
  paginated,
  totalFiltered,
  page,
  pages,
  pendingToggles,
  confirmDelete,
  onPageChange,
  onToggleActive,
  onConfirmDelete,
  onDelete,
}: Props) {
  if (paginated.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 border border-white/5">
        <Tag size={32} className="text-white/10 mb-4" />
        <p className="font-mono text-[12px] uppercase tracking-widest text-white/20">
          {"// Nenhum cupom encontrado"}
        </p>
        <Link href="/admin/coupons/new" className="mt-4">
          <Button variant="ghost" size="sm">
            <Plus size={13} /> Criar primeiro cupom
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="border border-white/8 overflow-hidden overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5 bg-white/2">
              {["Código", "Tipo", "Valor", "Válido até", "Usos", "Aplica-se a", "Ativo", "Ações"].map((h, i) => (
                <th
                  key={h}
                  className={`px-4 py-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/25 ${
                    i === 6 ? "text-center" : i === 7 ? "text-right" : "text-left"
                  }`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.map((coupon) => {
              const expired = isExpired(coupon);
              const inactiveOrExpired = !coupon.active || expired;
              return (
                <tr
                  key={coupon.id}
                  className={`border-b border-white/4 transition-all duration-150 ${
                    inactiveOrExpired ? "opacity-50" : "hover:bg-brand-pink/3"
                  }`}
                >
                  <td className="px-4 py-3">
                    <span className="font-mono text-[15px] font-bold text-white tracking-wider">
                      {coupon.code}
                    </span>
                    {coupon.description && (
                      <p className="font-mono text-[11px] text-white/30 mt-0.5 max-w-[200px] truncate">
                        {`// ${coupon.description}`}
                      </p>
                    )}
                    {coupon.first_purchase_only && (
                      <span className="inline-block mt-1 font-mono text-[9px] uppercase tracking-widest text-[#FFD700]/60 border border-[#FFD700]/20 px-1.5 py-0.5">
                        1ª compra
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3"><DiscountTypeBadge type={coupon.discount_type} /></td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-[15px] font-bold text-white">
                      {formatDiscount(coupon)}
                    </span>
                    {coupon.max_discount_cents != null && (
                      <p className="font-mono text-[10px] text-white/25">
                        {`// máx ${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(coupon.max_discount_cents / 100)}`}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {coupon.valid_until && (
                        <Calendar size={12} className={expired ? "text-red-400/60" : "text-white/20"} />
                      )}
                      <span className={`font-mono text-[12px] ${expired ? "text-red-400/60" : "text-white/50"}`}>
                        {formatDate(coupon.valid_until)}
                      </span>
                    </div>
                    {expired && (
                      <span className="font-mono text-[9px] uppercase tracking-widest text-red-400/60">
                        expirado
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <Users size={12} className="text-white/20" />
                      <span className="font-mono text-[12px] text-white/50">
                        {coupon.usage_count}
                        <span className="text-white/25"> / {coupon.usage_limit_total ?? "∞"}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-[11px] text-white/35 uppercase tracking-wider">
                      {coupon.applies_to === "all" ? "Todos" : coupon.applies_to === "products" ? "Produtos" : "Categorias"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      type="button"
                      onClick={() => onToggleActive(coupon)}
                      disabled={pendingToggles.has(coupon.id)}
                      className={`relative w-10 h-5 border transition-all disabled:opacity-40 ${
                        coupon.active ? "bg-brand-pink/15 border-brand-pink/40" : "bg-white/4 border-white/10"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 w-4 h-4 transition-all ${
                          coupon.active ? "left-5 bg-brand-pink" : "left-0.5 bg-white/20"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link href={`/admin/coupons/${coupon.id}`} className="p-1.5 text-white/25 hover:text-brand-pink">
                        <Pencil size={15} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onConfirmDelete(coupon.id)}
                        className="p-1.5 text-white/25 hover:text-red-400"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <CouponsPaginationBar
          totalFiltered={totalFiltered}
          page={page}
          pages={pages}
          onPageChange={onPageChange}
        />
      </div>

      <CouponSoftDeleteModal
        couponId={confirmDelete}
        onClose={() => onConfirmDelete(null)}
        onConfirm={onDelete}
      />
    </>
  );
}
