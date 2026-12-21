"use client";
/**
 * Resumo público do pedido consultado por número e e-mail na página de rastreio.
 */

import { CreditCard, MapPin, Package } from "lucide-react";
import { useTranslation } from "react-i18next";
import { isOrderStatus, type OrderStatus } from "@features/orders/consts/orders.const";
import type { OrderTrackingEvent, TrackOrderData } from "@features/orders/types/order.types";
import { formatPrice } from "@features/products/utils/formatPrice";
import { OrderTrackTimeline } from "./OrderTrackTimeline";

const STATUS_STYLE = {
  pending: { bg: "bg-yellow-100", text: "text-yellow-800" },
  paid: { bg: "bg-green-100", text: "text-green-800" },
  processing: { bg: "bg-blue-100", text: "text-blue-800" },
  shipped: { bg: "bg-purple-100", text: "text-purple-800" },
  delivered: { bg: "bg-green-100", text: "text-green-800" },
  cancelled: { bg: "bg-red-100", text: "text-red-800" },
  payment_failed: { bg: "bg-red-100", text: "text-red-800" },
  refunded: { bg: "bg-gray-100", text: "text-gray-800" },
} as const satisfies Record<OrderStatus, { bg: string; text: string }>;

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
  const statusStyle = isOrderStatus(order.status) ? STATUS_STYLE[order.status] : STATUS_STYLE.pending;
  const createdAt = new Date(order.created_at).toLocaleDateString(i18n.language || "pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="w-full max-w-lg mx-auto mt-8 flex flex-col gap-4">
      <div className="border-4 border-black dark:border-brand-pink shadow-[6px_6px_0_#FF00B6] bg-white dark:bg-[#1a1a1a] p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="font-poppins text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-gray-500">
              {t("orderTrack.orderNumberLabel")}
            </p>
            <p className="font-poppins font-black text-xl tracking-wider text-black dark:text-white mt-0.5">
              #{order.order_number}
            </p>
          </div>
          <span
            className={`font-poppins text-xs font-bold uppercase tracking-wider px-3 py-1.5 border-2 border-black ${statusStyle.bg} ${statusStyle.text} whitespace-nowrap`}
          >
            {isOrderStatus(order.status) ? t(STATUS_LABEL_KEY[order.status]) : order.status}
          </span>
        </div>
        <p className="font-inter text-xs text-gray-400 dark:text-gray-500">
          {t("orderTrack.placedAt", { date: createdAt })}
        </p>
      </div>

      <OrderTrackTimeline
        trackingCode={order.tracking_code}
        trackingCarrier={order.tracking_carrier}
        trackingEvents={trackingEvents}
      />

      <div className="border-4 border-black dark:border-brand-pink shadow-[4px_4px_0_#000] dark:shadow-[4px_4px_0_#FF00B6] bg-white dark:bg-[#1a1a1a]">
        <div className="flex items-center gap-2 px-5 py-4 border-b-2 border-black dark:border-brand-pink/50">
          <Package size={14} className="text-brand-pink" />
          <h2 className="font-poppins font-black text-xs uppercase tracking-wider">
            {t("orderTrack.itemsTitle")}
          </h2>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-brand-pink/20">
          {order.order_items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 px-5 py-3">
              <div className="flex-1 min-w-0">
                <p className="font-poppins font-bold text-sm truncate">{item.product_name}</p>
                <p className="font-inter text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                  {item.color_name} · {item.quantity}×
                </p>
              </div>
              <span className="font-poppins font-semibold text-sm shrink-0">
                {formatPrice(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="border-t-2 border-black dark:border-brand-pink/50 px-5 py-4 flex justify-between items-baseline">
          <span className="font-poppins font-black text-sm uppercase tracking-wide">
            {t("orderTrack.total")}
          </span>
          <span className="font-yellowtail text-2xl text-brand-pink leading-none">
            {formatPrice(order.total)}
          </span>
        </div>
      </div>

      <div className="border-4 border-black dark:border-brand-pink shadow-[4px_4px_0_#000] dark:shadow-[4px_4px_0_#FF00B6] bg-white dark:bg-[#1a1a1a]">
        <div className="flex items-center gap-2 px-5 py-4 border-b-2 border-black dark:border-brand-pink/50">
          <MapPin size={14} className="text-brand-pink" />
          <h2 className="font-poppins font-black text-xs uppercase tracking-wider">
            {t("orderTrack.addressTitle")}
          </h2>
        </div>
        <div className="px-5 py-4">
          <p className="font-poppins font-semibold text-sm">{order.full_name}</p>
          <p className="font-inter text-sm text-gray-600 dark:text-gray-400 mt-1">
            {order.street}, {order.street_number}
            {order.complement ? ` — ${order.complement}` : ""}
          </p>
          <p className="font-inter text-sm text-gray-600 dark:text-gray-400">
            {order.neighborhood} · {order.city} / {order.state}
          </p>
          <p className="font-inter text-xs text-gray-400 dark:text-gray-500 mt-1">
            {t("orderTrack.postalCodeLabel")} {order.cep}
          </p>
        </div>
      </div>

      <div className="border-4 border-black dark:border-brand-pink shadow-[4px_4px_0_#000] dark:shadow-[4px_4px_0_#FF00B6] bg-white dark:bg-[#1a1a1a]">
        <div className="flex items-center gap-2 px-5 py-4 border-b-2 border-black dark:border-brand-pink/50">
          <CreditCard size={14} className="text-brand-pink" />
          <h2 className="font-poppins font-black text-xs uppercase tracking-wider">
            {t("orderTrack.paymentTitle")}
          </h2>
        </div>
        <div className="px-5 py-4">
          <p className="font-poppins font-semibold text-sm">
            {t(`orderTrack.paymentMethods.${order.payment_method}`, { defaultValue: order.payment_method })}
            {order.payment_method === "card" && order.installments > 1 ? ` · ${order.installments}×` : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
