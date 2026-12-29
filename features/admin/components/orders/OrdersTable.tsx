"use client";
/**
 * Component: OrdersTable — tabela paginada de pedidos com status, pagamento e estado Melhor Envio.
 *
 * Renderiza linhas clicáveis para o detalhe do pedido sem checkboxes fictícios de ação em lote.
 *
 * Usado em: features/admin/components/orders/OrdersListClient.tsx.
 */
import Link from "next/link";
import { clsx } from "clsx";
import { Eye } from "lucide-react";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import {
  fmtOrderPrice,
  OrderStatusBadge,
} from "@features/admin/components/orders/OrderDetailPrimitives";
import {
  OrdersPaginationBar,
  PaymentCell,
} from "@features/admin/components/orders/OrdersPaginationBar";
import type { OrderListRow } from "@features/admin/types/sales.types";

const STATUS_ROW_STYLE: Record<string, string> = {
  pending: "border-l-[#FFD700]/25 hover:bg-[#FFD700]/5 hover:border-l-[#FFD700]/60",
  paid: "border-l-brand-pink/25 hover:bg-brand-pink/5 hover:border-l-brand-pink/60",
  processing: "border-l-blue-500/25 hover:bg-blue-500/5 hover:border-l-blue-500/60",
  shipped: "border-l-brand-pink/25 hover:bg-brand-pink/5 hover:border-l-brand-pink/60",
  delivered: "border-l-emerald-500/25 hover:bg-emerald-500/5 hover:border-l-emerald-500/60",
  cancelled: "border-l-white/10 hover:bg-white/3",
  refunded: "border-l-red-500/25 hover:bg-red-500/5 hover:border-l-red-500/60",
  payment_failed: "border-l-red-500/25 hover:bg-red-500/5 hover:border-l-red-500/60",
};

function formatOrderDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return (
    d.toLocaleDateString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    }) +
    " " +
    d.toLocaleTimeString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      hour: "2-digit",
      minute: "2-digit",
    })
  );
}

interface OrdersTableProps {
  orders: OrderListRow[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  hasFilters: boolean;
  onClearAll: () => void;
  onPageClick: (page: number) => void;
}

export function OrdersTable({
  orders,
  totalCount,
  totalPages,
  currentPage,
  hasFilters,
  onClearAll,
  onPageClick,
}: OrdersTableProps) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <AsciiEmpty />
        <p className="font-mono text-[12px] uppercase tracking-widest text-white/25">
          {`// ${hasFilters ? "Nenhum pedido com esses filtros" : "Nenhum pedido ainda"}`}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="font-mono text-[11px] uppercase tracking-widest text-brand-pink hover:underline"
          >
            {"[ Limpar filtros ]"}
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
              {["Pedido", "Data", "Cliente", "Total", "Status", "Pagamento", "ME", "Ações"].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/30 font-normal border-b border-white/5 text-left whitespace-nowrap"
                >
                  {`// ${h}`}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const rowStyle = STATUS_ROW_STYLE[order.status] ?? STATUS_ROW_STYLE.cancelled;
              const meLabel = order.me_status ?? (order.me_order_id ? "gerada" : null);

              return (
                <tr
                  key={order.id}
                  className={clsx(
                    "bg-[#0a0a0a] border-b border-white/5 border-l-2 transition-all duration-150 group",
                    rowStyle,
                  )}
                >
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-mono text-[13px] text-brand-pink/85 tracking-wider hover:text-brand-pink"
                    >
                      #{order.order_number}
                    </Link>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-mono text-[12px] text-white/40 tabular-nums">
                      {formatOrderDate(order.created_at)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-poppins text-[13px] text-white/75 font-medium leading-tight truncate max-w-[200px]">
                        {order.full_name}
                      </span>
                      <span className="font-mono text-[11px] text-white/30 truncate max-w-[200px]">
                        {order.email}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-mono text-[14px] text-white/85 font-bold tabular-nums">
                      {fmtOrderPrice(order.total)}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <PaymentCell method={order.payment_method} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {meLabel ? (
                      <span className="font-mono text-[10px] uppercase tracking-wider text-brand-blue/80 border border-brand-blue/25 bg-brand-blue/5 px-1.5 py-0.5">
                        {meLabel}
                      </span>
                    ) : (
                      <span className="font-mono text-[11px] text-white/15">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-white/40 hover:text-brand-pink border border-white/10 hover:border-brand-pink/40 px-2.5 py-1 transition-all duration-150"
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

      {totalPages > 1 && (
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
