"use client";
/**
 * Component: CustomerHistoryModal — modal Cyber Terminal com histórico de pedidos de um cliente.
 *
 * Exibe LTV/AOV confirmados, contato e tabela de todos os pedidos com links para /admin/orders/[id].
 *
 * Usado em: features/admin/components/customers/CustomersListClient.tsx.
 */
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { formatCustomersBRL } from "@features/admin/components/customers/CustomersTableSection";
import { OrderStatusBadge } from "@features/admin/components/orders/OrderDetailPrimitives";
import { Button } from "@features/admin/components/primitives/Button";
import { Modal } from "@features/admin/components/primitives/Modal";
import type { CustomerRow } from "@features/admin/types/sales.types";
import { fmtDate, fmtDateTime } from "@features/admin/utils/formatDate";

interface Props {
  customer: CustomerRow | null;
  onClose: () => void;
}

export function CustomerHistoryModal({ customer, onClose }: Props) {
  return (
    <Modal
      open={Boolean(customer)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={customer?.name || "Cliente"}
      description={customer?.email ?? ""}
      size="lg"
      footer={
        <Button variant="secondary" size="sm" onClick={onClose}>
          Fechar
        </Button>
      }
    >
      {customer && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "LTV Confirmado", value: formatCustomersBRL(customer.total_spent), color: "text-[#FFD700]" },
              {
                label: "Ticket Médio",
                value: customer.avg_order_value > 0 ? formatCustomersBRL(customer.avg_order_value) : "—",
                color: "text-brand-blue",
              },
              {
                label: "Confirmados / Total",
                value: `${customer.confirmed_orders} / ${customer.total_orders}`,
                color: "text-brand-pink",
              },
              {
                label: "Telefone",
                value: customer.phone ?? "—",
                color: "text-white/75",
              },
            ].map((item) => (
              <div key={item.label} className="border border-white/10 bg-[#050505] p-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/30">
                  {item.label}
                </p>
                <p className={`font-mono text-[13px] mt-1 tabular-nums truncate ${item.color}`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-1 font-mono text-[11px] text-white/35">
            <span>Primeiro pedido: {fmtDate(customer.first_order_at)}</span>
            <span>Último pedido: {fmtDateTime(customer.last_order_at)}</span>
          </div>

          <div className="border border-white/10 bg-[#050505] overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-brand-pink/30">
                  {["Pedido", "Data", "Status", "Pagamento", "Total", "Ação"].map((h, i) => (
                    <th
                      key={h}
                      className={`px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/30 font-normal ${i >= 4 ? "text-right" : "text-left"}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {customer.orders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-white/5 last:border-0 hover:bg-brand-pink/4 transition-colors"
                  >
                    <td className="px-3 py-2.5 font-mono text-[12px] text-brand-pink/85 whitespace-nowrap">
                      #{order.order_number}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-white/45 whitespace-nowrap tabular-nums">
                      {fmtDateTime(order.created_at)}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[11px] text-white/50 uppercase">
                      {order.payment_method}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono text-[12px] text-white/85 tabular-nums whitespace-nowrap">
                      {formatCustomersBRL(order.total)}
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-brand-blue/80 hover:text-brand-blue border border-brand-blue/25 px-2 py-1"
                      >
                        <ExternalLink size={11} />
                        Abrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Modal>
  );
}
