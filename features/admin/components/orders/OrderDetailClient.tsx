/**
 * Component: OrderDetailClient — coordena detalhes, eventos de entrega e painel de ações do pedido.
 */
"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OrderActionsSidebar } from "@features/admin/components/orders/OrderActionsSidebar";
import { OrderCustomerShippingCards } from "@features/admin/components/orders/OrderCustomerShippingCards";
import {
  fmtOrderPrice,
  OrderStatusBadge,
} from "@features/admin/components/orders/OrderDetailPrimitives";
import { OrderItemsCard } from "@features/admin/components/orders/OrderItemsCard";
import { useOrderDetailActions } from "@features/admin/hooks/useOrderDetailActions";
import type {
  OrderDetailItem,
  OrderDetailOrder,
  TrackingEvent,
} from "@features/admin/types/order/orderDetail.types";
import { fmtDateTime } from "@features/admin/utils/formatDate";

interface Props {
  order: OrderDetailOrder;
  items: OrderDetailItem[];
  events: TrackingEvent[];
}

export function OrderDetailClient({ order, items, events }: Props) {
  const actions = useOrderDetailActions(order);

  return (
    <div className="min-h-full pb-10">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex flex-col gap-0.5">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-white/20 hover:text-brand-pink transition-colors mb-2"
          >
            <ArrowLeft size={13} />
            Pedidos
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-[Shrikhand] text-4xl text-white tracking-wider leading-none">
              #{order.order_number}
            </h1>
            <OrderStatusBadge status={order.status} />
            <span className="font-mono text-[12px] text-white/20">
              {`// ${fmtDateTime(order.created_at)}`}
            </span>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="font-mono text-3xl text-white font-bold tabular-nums">
            {fmtOrderPrice(order.total)}
          </div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-white/20 mt-0.5">
            {`// ${order.payment_method}`}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <OrderItemsCard order={order} items={items} />
          <OrderCustomerShippingCards order={order} events={events} />
        </div>
        <div className="lg:col-span-1">
          <OrderActionsSidebar order={order} actions={actions} />
        </div>
      </div>
    </div>
  );
}
