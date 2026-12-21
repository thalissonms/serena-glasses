/**
 * Component: OrdersTable — tabela paginada de pedidos com seleção de linhas e badges de pagamento.
 */
"use client";

import Link from "next/link";
import { clsx } from "clsx";
import { CheckSquare, Eye, Square } from "lucide-react";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import {
  fmtOrderPrice,
  OrderStatusBadge,
} from "@features/admin/components/orders/OrderDetailPrimitives";
import {
  OrdersPaginationBar,
  PaymentCell,
} from "@features/admin/components/orders/OrdersPaginationBar";
import type { OrderInterface } from "@features/admin/types/order/orders.types";

const STATUS_ROW_STYLE: Record<string, string> = {
  pending: "border-l-[#FFD700]/20 hover:bg-[#FFD700]/5 hover:border-l-[#FFD700]/50",
  paid: "border-l-brand-pink/20 hover:bg-brand-pink/5 hover:border-l-brand-pink/50",
  processing: "border-l-blue-500/20 hover:bg-blue-500/5 hover:border-l-blue-500/50",
  shipped: "border-l-[var(--brand-pink)]/20 hover:bg-brand-pink/5 hover:border-l-[var(--brand-pink)]/50",
  delivered: "border-l-emerald-500/20 hover:bg-emerald-500/5 hover:border-l-emerald-500/50",
  cancelled: "border-l-white/5 hover:bg-white/3",
  refunded: "border-l-red-500/20 hover:bg-red-500/5 hover:border-l-red-500/50",
  payment_failed: "border-l-red-500/20 hover:bg-red-500/5 hover:border-l-red-500/50",
};

function formatOrderDate(iso: string): string {
  const d = new Date(iso);
  return (
    d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" }) +
    " " +
    d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  );
}

interface OrdersTableProps {
  orders: OrderInterface[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  paymentFilter: string;
  hasFilters: boolean;
  selectedRows: Set<string>;
  allSelected: boolean;
  onToggleRow: (id: string) => void;
  onToggleAll: () => void;
  onClearAll: () => void;
  onPageClick: (page: number) => void;
}

export function OrdersTable(props: OrdersTableProps) {
  const {
    orders,
    totalCount,
    totalPages,
    currentPage,
    paymentFilter,
    hasFilters,
    selectedRows,
    allSelected,
    onToggleRow,
    onToggleAll,
    onClearAll,
    onPageClick,
  } = props;

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <AsciiEmpty />
        <p className="font-mono text-[12px] uppercase tracking-widest text-white/20">
          {`// ${hasFilters ? "Nenhum pedido com esses filtros" : "Nenhum pedido ainda"}`}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="font-mono text-[11px] uppercase tracking-widest text-brand-pink hover:underline"
          >
            {"// Limpar filtros"}
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-[#0a0a0a]">
              <th className="px-4 py-3 w-8 border-b border-white/5">
                <button
                  type="button"
                  onClick={onToggleAll}
                  className="text-white/20 hover:text-white/50 transition-colors"
                >
                  {allSelected ? <CheckSquare size={16} className="text-brand-pink" /> : <Square size={16} />}
                </button>
              </th>
              {["Pedido", "Data", "Cliente", "Total", "Status", "Pagamento", "ME", "Ações"].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/25 font-normal border-b border-white/5 text-left"
                >
                  {`// ${h}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const isSelected = selectedRows.has(order.id);
              const rowStyle = STATUS_ROW_STYLE[order.status] ?? STATUS_ROW_STYLE.cancelled;

              return (
                <tr
                  key={order.id}
                  onClick={() => onToggleRow(order.id)}
                  className={clsx(
                    "bg-[#0a0a0a] border-b border-white/3 border-l-2 transition-all duration-150 group cursor-pointer",
                    rowStyle,
                    isSelected && "bg-brand-pink/6! border-l-[var(--brand-pink)]/40!",
                  )}
                >
                  <td className="px-4 py-3 w-8" onClick={(e) => { e.stopPropagation(); onToggleRow(order.id); }}>
                    <div className="text-white/20 group-hover:text-white/40 transition-colors">
                      {isSelected ? <CheckSquare size={16} className="text-brand-pink" /> : <Square size={16} />}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-[13px] text-brand-pink/80 tracking-wider group-hover:text-brand-pink">
                      #{order.order_number}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-mono text-[12px] text-white/35">
                      {`// ${formatOrderDate(order.created_at)}`}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-poppins text-[14px] text-white/65 font-medium leading-tight">
                        {order.full_name}
                      </span>
                      <span className="font-mono text-[11px] text-white/20 truncate max-w-[180px]">
                        {`// ${order.email}`}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-mono text-[15px] text-white/75 font-bold tabular-nums">
                      {fmtOrderPrice(order.total)}
                    </span>
                  </td>
                  <td className="px-4 py-3"><OrderStatusBadge status={order.status} /></td>
                  <td className="px-4 py-3"><PaymentCell method={order.payment_method} /></td>
                  <td className="px-4 py-3"><span className="font-mono text-[11px] text-white/12">{"// —"}</span></td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-white/20 hover:text-brand-pink border border-white/8 hover:border-brand-pink/30 px-2 py-1 transition-all duration-150"
                    >
                      <Eye size={13} />
                      Ver
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {(totalPages > 1 || paymentFilter) && (
        <OrdersPaginationBar
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          onPageClick={onPageClick}
        />
      )}
    </>
  );
}
