"use client";
/**
 * Subcomponentes de código de rastreio e timeline de eventos de envio do pedido.
 */

import { Radio, Truck } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { OrderTrackingEvent } from "@features/orders/types/order.types";

export function OrderTrackTimeline({
  trackingCode,
  trackingCarrier,
  trackingEvents,
}: {
  trackingCode?: string | null;
  trackingCarrier?: string | null;
  trackingEvents: OrderTrackingEvent[];
}) {
  const { t, i18n } = useTranslation("general");
  const dateLocale = i18n.language || "pt-BR";

  return (
    <>
      {(trackingCode || trackingCarrier) && (
        <div className="border-4 border-black dark:border-purple-500 shadow-[4px_4px_0_#000] dark:shadow-[4px_4px_0_#a855f7] bg-white dark:bg-[#1a1a1a]">
          <div className="flex items-center gap-2 px-5 py-4 border-b-2 border-black dark:border-purple-500/50">
            <Truck size={14} className="text-purple-500" />
            <h2 className="font-poppins font-black text-xs uppercase tracking-wider">
              {t("orderTrack.trackingTitle")}
            </h2>
          </div>
          <div className="px-5 py-4">
            {trackingCode && (
              <p className="font-mono font-bold text-sm text-black dark:text-white">{trackingCode}</p>
            )}
            {trackingCarrier && (
              <p className="font-inter text-xs text-gray-500 dark:text-gray-400 mt-0.5">{trackingCarrier}</p>
            )}
          </div>
        </div>
      )}

      {trackingEvents.length > 0 && (
        <div className="border-4 border-black dark:border-purple-500 shadow-[4px_4px_0_#000] dark:shadow-[4px_4px_0_#a855f7] bg-white dark:bg-[#1a1a1a]">
          <div className="flex items-center gap-2 px-5 py-4 border-b-2 border-black dark:border-purple-500/50">
            <Radio size={14} className="text-purple-500" />
            <h2 className="font-poppins font-black text-xs uppercase tracking-wider">
              {t("orderTrack.historyTitle")}
            </h2>
          </div>
          <div className="px-5 py-4">
            <ol className="relative border-l-2 border-black dark:border-purple-500/40 ml-2 space-y-0">
              {trackingEvents.map((ev, idx) => {
                const date = new Date(ev.occurred_at);
                const dateStr = date.toLocaleDateString(dateLocale, {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                });
                const timeStr = date.toLocaleTimeString(dateLocale, {
                  hour: "2-digit",
                  minute: "2-digit",
                });
                return (
                  <li key={ev.id} className="ml-4 pb-5 last:pb-0">
                    <span
                      className={`absolute -left-2.5 mt-1 h-4 w-4 border-2 border-black dark:border-purple-500 ${idx === 0 ? "bg-purple-500" : "bg-white dark:bg-[#1a1a1a]"}`}
                    />
                    <p className="font-poppins font-bold text-sm text-black dark:text-white leading-snug">
                      {ev.description}
                    </p>
                    {ev.location && (
                      <p className="font-inter text-xs text-gray-500 dark:text-gray-400 mt-0.5">{ev.location}</p>
                    )}
                    <p className="font-inter text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                      {t("orderTrack.atTime", { date: dateStr, time: timeStr })}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      )}
    </>
  );
}
