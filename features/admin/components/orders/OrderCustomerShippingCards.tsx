/**
 * Component: OrderCustomerShippingCards — cliente, endereço, timeline de rastreio e metadados.
 */
"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { ChevronDown, ChevronUp, Clock, MapPin, User } from "lucide-react";
import {
  fmtOrderCEP,
  fmtOrderCPF,
  OrderDataRow,
  OrderSectionCard,
} from "@features/admin/components/orders/OrderDetailPrimitives";
import type {
  OrderDetailOrder,
  TrackingEvent,
} from "@features/admin/types/order/orderDetail.types";
import { fmtDateTime } from "@features/admin/utils/formatDate";

interface Props {
  order: OrderDetailOrder;
  events: TrackingEvent[];
}

export function OrderCustomerShippingCards({ order, events }: Props) {
  const [metadataExpanded, setMetadataExpanded] = useState(false);

  return (
    <>
      <OrderSectionCard title="Cliente" icon={<User size={15} />}>
        <div className="flex flex-col">
          <OrderDataRow label="Nome" value={order.full_name} />
          <OrderDataRow label="Email" value={order.email} mono />
          <OrderDataRow label="CPF" value={fmtOrderCPF(order.cpf)} mono />
          <OrderDataRow label="Telefone" value={order.phone ?? "—"} mono />
        </div>
      </OrderSectionCard>

      <OrderSectionCard title="Endereço de Entrega" icon={<MapPin size={15} />}>
        <div className="flex flex-col">
          <OrderDataRow label="CEP" value={fmtOrderCEP(order.cep)} mono />
          <OrderDataRow
            label="Endereço"
            value={
              order.street
                ? `${order.street}, ${order.street_number ?? "s/n"}${order.complement ? ` — ${order.complement}` : ""}`
                : "—"
            }
          />
          <OrderDataRow label="Bairro" value={order.neighborhood ?? "—"} />
          <OrderDataRow
            label="Cidade / Estado"
            value={order.city ? `${order.city} / ${order.state}` : "—"}
          />
          <OrderDataRow label="Serviço de frete" value={order.shipping_service_name ?? "—"} />
        </div>
      </OrderSectionCard>

      <OrderSectionCard title="Eventos de Rastreio" icon={<Clock size={15} />}>
        {events.length === 0 ? (
          <div className="py-6 text-center">
            <span className="font-mono text-[11px] uppercase tracking-widest text-white/15">
              {"// Nenhum evento de rastreio registrado"}
            </span>
          </div>
        ) : (
          <div className="flex flex-col">
            {events.map((event, i) => (
              <div key={event.id} className="flex gap-3 pb-4 last:pb-0">
                <div className="flex flex-col items-center">
                  <div
                    className={clsx(
                      "w-2 h-2 border mt-1.5 shrink-0",
                      i === 0
                        ? "border-brand-pink bg-brand-pink/30 shadow-[0_0_6px_var(--brand-pink)]"
                        : "border-white/15 bg-transparent",
                    )}
                  />
                  {i < events.length - 1 && <div className="w-px flex-1 bg-white/6 mt-1 min-h-[16px]" />}
                </div>
                <div className="flex flex-col gap-0.5 pb-1">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-white/20">
                    {`// ${fmtDateTime(event.occurred_at)}${event.location ? ` · ${event.location}` : ""}`}
                  </span>
                  <span className="font-poppins text-[14px] text-white/60">{event.description}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </OrderSectionCard>

      <div className="bg-[#0a0a0a] border border-white/6">
        <button
          type="button"
          onClick={() => setMetadataExpanded((v) => !v)}
          className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left hover:bg-white/2 transition-colors"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/25">
            {"// Metadados do Pedido"}
          </span>
          {metadataExpanded ? (
            <ChevronUp size={15} className="text-white/15" />
          ) : (
            <ChevronDown size={15} className="text-white/15" />
          )}
        </button>
        {metadataExpanded && (
          <div className="px-4 pb-4 border-t border-white/5">
            <div className="flex flex-col mt-3">
              <OrderDataRow label="ID do pedido" value={order.id} mono />
              <OrderDataRow label="MP Payment ID" value={order.mp_payment_id ?? "—"} mono />
              <OrderDataRow label="Método de pagamento" value={order.payment_method} mono />
              <OrderDataRow label="Tentativas de pagamento" value={String(order.payment_attempts)} mono />
              <OrderDataRow label="Pago em" value={fmtDateTime(order.paid_at)} mono />
              <OrderDataRow label="Enviado em" value={fmtDateTime(order.shipped_at)} mono />
              <OrderDataRow label="Entregue em" value={fmtDateTime(order.delivered_at)} mono />
              <OrderDataRow label="Expira em" value={fmtDateTime(order.expires_at)} mono />
              <OrderDataRow label="Cancelado em" value={fmtDateTime(order.cancelled_at)} mono />
              <OrderDataRow label="Motivo cancel." value={order.cancel_reason ?? "—"} mono />
              {order.coupon_code && (
                <>
                  <OrderDataRow label="Cupom aplicado" value={order.coupon_code} mono />
                  <OrderDataRow label="Desconto (cents)" value={String(order.discount)} mono />
                </>
              )}
              <OrderDataRow label="ME Order ID" value={order.me_order_id ?? "—"} mono />
              <OrderDataRow label="ME Status" value={order.me_status ?? "—"} mono />
              <OrderDataRow label="Atualizado em" value={fmtDateTime(order.updated_at)} mono />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
