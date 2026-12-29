/**
 * Component: LatestOrdersTable — tabela compacta dos 10 últimos pedidos sem corte em 1280px.
 *
 * Exibe número do pedido, cliente, valor, badge de status e data em fuso America/Sao_Paulo.
 *
 * Usado em: features/admin/components/dashboard/DashboardClient.tsx.
 */
import Link from "next/link";
import type { LatestOrder } from "@features/admin/services/dashboard.service";
import { formatPrice } from "@features/products/utils/formatPrice";

const STATUS_NEON: Record<string, { bg: string; color: string }> = {
  pending: { bg: "rgba(255,215,0,0.08)", color: "#FFD700" },
  paid: { bg: "rgba(255,0,182,0.08)", color: "var(--brand-pink)" },
  processing: { bg: "rgba(80,120,255,0.1)", color: "#8899FF" },
  shipped: { bg: "rgba(160,60,255,0.1)", color: "#BB77FF" },
  delivered: { bg: "rgba(0,240,120,0.08)", color: "#00EE88" },
  cancelled: { bg: "rgba(255,50,80,0.08)", color: "#FF5566" },
  refunded: { bg: "rgba(255,120,0,0.08)", color: "#FF8844" },
  payment_failed: { bg: "rgba(255,0,60,0.08)", color: "#FF2244" },
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Aguard.",
  paid: "Pago",
  processing: "Proc.",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancel.",
  refunded: "Reemb.",
  payment_failed: "Falha",
};

function shortDate(iso: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

interface Props {
  orders: LatestOrder[];
}

export function LatestOrdersTable({ orders }: Props) {
  if (orders.length === 0) {
    return (
      <div className="flex items-center justify-center py-10">
        <p className="font-mono text-[11px] uppercase tracking-widest text-white/15">
          Sem pedidos recentes
        </p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse table-fixed">
        <colgroup>
          <col className="w-[24%]" />
          <col className="w-[24%]" />
          <col className="w-[20%]" />
          <col className="w-[18%]" />
          <col className="w-[14%]" />
        </colgroup>
        <thead>
          <tr className="border-b border-white/10">
            <th className="pb-2.5 pr-2 font-mono text-[9px] uppercase tracking-[0.15em] text-brand-pink/70 text-left font-normal whitespace-nowrap">
              Pedido
            </th>
            <th className="pb-2.5 pr-2 font-mono text-[9px] uppercase tracking-[0.15em] text-brand-pink/70 text-left font-normal whitespace-nowrap">
              Cliente
            </th>
            <th className="pb-2.5 pr-2 font-mono text-[9px] uppercase tracking-[0.15em] text-brand-pink/70 text-left font-normal whitespace-nowrap">
              Valor
            </th>
            <th className="pb-2.5 pr-2 font-mono text-[9px] uppercase tracking-[0.15em] text-brand-pink/70 text-left font-normal whitespace-nowrap">
              Status
            </th>
            <th className="pb-2.5 font-mono text-[9px] uppercase tracking-[0.15em] text-brand-pink/70 text-right font-normal whitespace-nowrap">
              Data
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const neon = STATUS_NEON[order.status] ?? STATUS_NEON.cancelled;
            return (
              <tr
                key={order.id}
                className="border-b border-white/5 last:border-0 hover:bg-white/3 transition-colors"
              >
                <td className="py-2 pr-2 truncate">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="font-mono text-[11px] text-brand-blue/85 hover:text-brand-blue transition-colors whitespace-nowrap"
                  >
                    #{order.order_number}
                  </Link>
                </td>
                <td className="py-2 pr-2 truncate">
                  <span
                    className="font-poppins text-[12px] text-white/60 truncate block"
                    title={order.full_name}
                  >
                    {order.full_name}
                  </span>
                </td>
                <td className="py-2 pr-2 whitespace-nowrap">
                  <span className="font-mono font-bold text-[12px] text-white tabular-nums leading-none">
                    {order.total !== null ? formatPrice(order.total) : "—"}
                  </span>
                </td>
                <td className="py-2 pr-2">
                  <span
                    className="inline-block font-mono text-[9px] uppercase tracking-[0.08em] px-1.5 py-0.5 whitespace-nowrap rounded-none"
                    style={{
                      background: neon.bg,
                      color: neon.color,
                      border: `1px solid ${neon.color}4d`,
                    }}
                  >
                    {STATUS_LABEL[order.status] ?? order.status}
                  </span>
                </td>
                <td className="py-2 text-right whitespace-nowrap">
                  <span className="font-mono text-[11px] text-white/65 tabular-nums">
                    {shortDate(order.created_at)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
