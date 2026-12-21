"use client";
/**
 * Component: OrderTrackResult — resumo público do pedido consultado no estilo Y2K.
 *
 * Exibe número, badge de status legível em claro/escuro, timeline de envio, itens com
 * total em Y2KPrice, endereço mascarado e forma de pagamento.
 *
 * Usado em: src/app/(app)/order/track/page.tsx.
 */
import clsx from "clsx";
import { CreditCard, MapPin, Package } from "lucide-react";
import { useTranslation } from "react-i18next";
import { isOrderStatus, type OrderStatus } from "@features/orders/consts/orders.const";
import { formatPrice } from "@features/products/utils/formatPrice";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { Y2KPrice } from "@shared/components/ui/Y2KPrice";
import { OrderTrackTimeline } from "./OrderTrackTimeline";
import type { OrderTrackingEvent, TrackOrderData } from "@features/orders/types/order.types";

const STATUS_STYLE = {
  pending:
    "bg-yellow-100 text-yellow-900 border-yellow-600 dark:bg-yellow-950/60 dark:text-yellow-300 dark:border-yellow-500/60",
  paid:
    "bg-green-100 text-green-900 border-green-600 dark:bg-green-950/60 dark:text-green-300 dark:border-green-500/60",
  processing:
    "bg-blue-100 text-blue-900 border-blue-600 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-500/60",
  shipped:
    "bg-purple-100 text-purple-900 border-brand-purple dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-500/60",
  delivered:
    "bg-green-100 text-green-900 border-green-600 dark:bg-green-950/60 dark:text-green-300 dark:border-green-500/60",
  cancelled:
    "bg-red-100 text-red-900 border-red-600 dark:bg-red-950/60 dark:text-red-300 dark:border-red-500/60",
  payment_failed:
    "bg-red-100 text-red-900 border-red-600 dark:bg-red-950/60 dark:text-red-300 dark:border-red-500/60",
  refunded:
    "bg-gray-100 text-gray-900 border-gray-500 dark:bg-gray-900/70 dark:text-gray-300 dark:border-gray-500/60",
} as const satisfies Record<OrderStatus, string>;

const STATUS_LABEL_KEY = {
  pending: "orderTrack.status.pending",
  paid: "orderTrack.status.paid",
  processing: "orderTrack.status.processing",
  shipped: "orderTrack.status.shipped",
  delivered: "orderTrack.status.delivered",
  cancelled: "orderTrack.status.cancelled",
  payment_failed: "orderTrack.status.payment_failed",
  refunded: "orderTrack.status.refunded",
} as const satisfies Record<OrderStatus, `orderTrack.status.${OrderStatus}`>;

export default function OrderTrackResult({
  order,
  trackingEvents = [],
}: {
  order: TrackOrderData;
  trackingEvents?: OrderTrackingEvent[];
}) {
  const { t, i18n } = useTranslation("general");
  const statusClasses = isOrderStatus(order.status) ? STATUS_STYLE[order.status] : STATUS_STYLE.pending;
  const createdAt = new Date(order.created_at).toLocaleDateString(i18n.language || "pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto mt-8 flex w-full max-w-lg flex-col gap-5">
      <Y2KPanel>
        <Y2KPanelHeader
          left={
            <span className="font-mono text-xs font-extrabold tracking-widest text-brand-black uppercase">
              {t("orderTrack.orderNumberLabel")}
            </span>
          }
        />
        <div className="px-5 pt-2 pb-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xl font-black tracking-wider text-brand-black dark:text-brand-white">
              #{order.order_number}
            </p>
            <span
              className={clsx(
                "rounded-md border-2 px-3 py-1 font-mono text-xs font-extrabold tracking-wider whitespace-nowrap uppercase shadow-[2px_2px_0px] shadow-brand-black/25",
                statusClasses,
              )}
            >
              {isOrderStatus(order.status) ? t(STATUS_LABEL_KEY[order.status]) : order.status}
            </span>
          </div>
          <p className="font-inter text-xs text-brand-black/65 dark:text-brand-white/65">
            {t("orderTrack.placedAt", { date: createdAt })}
          </p>
        </div>
      </Y2KPanel>

      <OrderTrackTimeline
        trackingCode={order.tracking_code}
        trackingCarrier={order.tracking_carrier}
        trackingEvents={trackingEvents}
      />

      <Y2KPanel>
        <Y2KPanelHeader
          left={
            <div className="flex items-center gap-2">
              <Package size={15} className="text-brand-black" aria-hidden="true" />
              <h2 className="font-poppins text-xs font-black tracking-wider text-brand-black uppercase">
                {t("orderTrack.itemsTitle")}
              </h2>
            </div>
          }
        />
        <div className="divide-y divide-brand-black/15 px-5 dark:divide-brand-pink/20">
          {order.order_items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-poppins text-sm font-bold text-brand-black dark:text-brand-white">
                  {item.product_name}
                </p>
                <p className="mt-0.5 font-inter text-xs text-brand-black/60 dark:text-brand-white/65">
                  {item.color_name} · {item.quantity}×
                </p>
              </div>
              <span className="shrink-0 font-mono text-sm font-bold text-brand-black dark:text-brand-white">
                {formatPrice(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between border-t-2 border-brand-black/75 px-5 py-4 dark:border-brand-pink/50">
          <span className="font-poppins text-sm font-black tracking-wide text-brand-black uppercase dark:text-brand-white">
            {t("orderTrack.total")}
          </span>
          <Y2KPrice cents={order.total} size="md" />
        </div>
      </Y2KPanel>

      <Y2KPanel>
        <Y2KPanelHeader
          left={
            <div className="flex items-center gap-2">
              <MapPin size={15} className="text-brand-black" aria-hidden="true" />
              <h2 className="font-poppins text-xs font-black tracking-wider text-brand-black uppercase">
                {t("orderTrack.addressTitle")}
              </h2>
            </div>
          }
        />
        <div className="px-5 pt-2 pb-5">
          <p className="font-poppins text-sm font-bold text-brand-black dark:text-brand-white">
            {order.full_name}
          </p>
          <p className="mt-1 font-inter text-sm text-brand-black/75 dark:text-brand-white/75">
            {order.street}, {order.street_number}
            {order.complement ? ` — ${order.complement}` : ""}
          </p>
          <p className="font-inter text-sm text-brand-black/75 dark:text-brand-white/75">
            {order.neighborhood} · {order.city} / {order.state}
          </p>
          <p className="mt-1 font-mono text-xs text-brand-black/60 dark:text-brand-white/60">
            {t("orderTrack.postalCodeLabel")} {order.cep}
          </p>
        </div>
      </Y2KPanel>

      <Y2KPanel>
        <Y2KPanelHeader
          left={
            <div className="flex items-center gap-2">
              <CreditCard size={15} className="text-brand-black" aria-hidden="true" />
              <h2 className="font-poppins text-xs font-black tracking-wider text-brand-black uppercase">
                {t("orderTrack.paymentTitle")}
              </h2>
            </div>
          }
        />
        <div className="px-5 pt-2 pb-5">
          <p className="font-poppins text-sm font-bold text-brand-black dark:text-brand-white">
            {t(`orderTrack.paymentMethods.${order.payment_method}`, {
              defaultValue: order.payment_method,
            })}
            {order.payment_method === "card" && order.installments > 1 ? ` · ${order.installments}×` : ""}
          </p>
        </div>
      </Y2KPanel>
    </div>
  );
}
