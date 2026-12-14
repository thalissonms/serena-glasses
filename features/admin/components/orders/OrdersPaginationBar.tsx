/**
 * Component: OrdersPaginationBar — célula de método de pagamento e paginação da tabela de pedidos.
 */
"use client";

import { clsx } from "clsx";
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  DollarSign,
  FileText,
  Zap,
} from "lucide-react";
import { Badge } from "@features/admin/components/primitives/Badge";

function getPageNumbers(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "…")[] = [1];
  if (current > 3) pages.push("…");
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) pages.push(p);
  if (current < total - 2) pages.push("…");
  pages.push(total);
  return pages;
}

export function PaymentCell({ method }: { method: string }) {
  if (method === "pix") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <Zap size={13} className="text-brand-pink" />
        <span className="font-mono text-[11px] text-white/40">{"// PIX"}</span>
      </span>
    );
  }
  if (method === "card" || method === "credit_card") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <CreditCard size={13} className="text-blue-400" />
        <span className="font-mono text-[11px] text-white/40">{"// Cartão"}</span>
      </span>
    );
  }
  if (method === "boleto" || method === "boleto_bancario") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <FileText size={13} className="text-[#FFD700]" />
        <span className="font-mono text-[11px] text-white/40">{"// Boleto"}</span>
      </span>
    );
  }
  if (method === "mercadopago") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <DollarSign size={13} className="text-[#00B1EA]" />
        <span className="font-mono text-[11px] text-white/40">{"// MercadoPago"}</span>
      </span>
    );
  }
  return <span className="font-mono text-[11px] text-white/25">{`// ${method ?? "—"}`}</span>;
}

interface OrdersPaginationBarProps {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  onPageClick: (page: number) => void;
}

export function OrdersPaginationBar({
  currentPage,
  totalPages,
  totalCount,
  onPageClick,
}: OrdersPaginationBarProps) {
  const pageNumbers = getPageNumbers(currentPage, totalPages);

  return (
    <div className="shrink-0 border-t border-white/5 px-6 py-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-3">
        <span className="font-mono text-[11px] uppercase tracking-widest text-white/20">
          {`// Pág. ${currentPage} / ${totalPages} · ${totalCount.toLocaleString("pt-BR")} pedidos`}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <div className="flex items-center gap-1.5 mr-3">
          <span className="font-mono text-[10px] uppercase tracking-widest text-white/12">{"// por pág."}</span>
          <Badge variant="dev" label="25" />
        </div>

        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageClick(currentPage - 1)}
          className="p-1.5 border border-white/8 text-white/20 hover:border-white/25 hover:text-white/50 disabled:opacity-20"
        >
          <ChevronLeft size={15} />
        </button>

        {pageNumbers.map((p, idx) =>
          p === "…" ? (
            <span key={`ellipsis-${idx}`} className="font-mono text-[12px] text-white/15 px-1">
              {"// …"}
            </span>
          ) : (
            <button
              type="button"
              key={p}
              onClick={() => onPageClick(p)}
              className={clsx(
                "w-7 h-7 font-mono text-[12px] border transition-all duration-150",
                p === currentPage
                  ? "border-brand-pink text-brand-pink bg-brand-pink/8"
                  : "border-white/8 text-white/25 hover:border-white/25 hover:text-white/55",
              )}
            >
              {p}
            </button>
          ),
        )}

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageClick(currentPage + 1)}
          className="p-1.5 border border-white/8 text-white/20 hover:border-white/25 hover:text-white/50 disabled:opacity-20"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
