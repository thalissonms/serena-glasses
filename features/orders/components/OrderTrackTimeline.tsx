"use client";
/**
 * Component: OrderTrackTimeline — código de rastreio e histórico de eventos no tema Y2K.
 *
 * Renderiza cartões chanfrados com tokens brand-purple/brand-pink e nós de timeline
 * estilizados para alto contraste em modo claro e escuro.
 *
 * Usado em: OrderTrackResult.
 */
import clsx from "clsx";
import { Radio, Truck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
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
        <Y2KPanel>
          <Y2KPanelHeader
            left={
              <div className="flex items-center gap-2">
                <Truck size={15} className="text-brand-black" aria-hidden="true" />
                <h2 className="font-poppins text-xs font-black tracking-wider text-brand-black uppercase">
                  {t("orderTrack.trackingTitle")}
                </h2>
              </div>
            }
          />
          <div className="px-5 pt-2 pb-5">
            {trackingCode && (
              <p className="font-mono text-sm font-black tracking-wider text-brand-black dark:text-brand-white">
                {trackingCode}
              </p>
            )}
            {trackingCarrier && (
              <p className="mt-0.5 font-inter text-xs text-brand-black/65 dark:text-brand-white/70">
                {trackingCarrier}
              </p>
            )}
          </div>
        </Y2KPanel>
      )}

      {trackingEvents.length > 0 && (
        <Y2KPanel>
          <Y2KPanelHeader
            left={
              <div className="flex items-center gap-2">
                <Radio size={15} className="text-brand-black" aria-hidden="true" />
                <h2 className="font-poppins text-xs font-black tracking-wider text-brand-black uppercase">
                  {t("orderTrack.historyTitle")}
                </h2>
              </div>
            }
          />
          <div className="px-5 pt-2 pb-5">
            <ol className="ml-2 space-y-0 border-l-2 border-brand-black/60 dark:border-brand-pink/50">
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
                  <li key={ev.id} className="relative ml-5 pb-5 last:pb-0">
                    <span
                      aria-hidden="true"
                      className={clsx(
                        "absolute top-1 -left-[29px] h-4 w-4 rounded-sm border-2 border-brand-black shadow-[1px_1px_0px] shadow-brand-purple dark:border-brand-pink",
                        idx === 0
                          ? "bg-brand-pink dark:bg-brand-purple"
                          : "bg-brand-light-surface-0 dark:bg-brand-dark-surface-0",
                      )}
                    />
                    <p className="font-poppins text-sm leading-snug font-bold text-brand-black dark:text-brand-white">
                      {ev.description}
                    </p>
                    {ev.location && (
                      <p className="mt-0.5 font-inter text-xs text-brand-black/65 dark:text-brand-white/70">
                        {ev.location}
                      </p>
                    )}
                    <p className="mt-0.5 font-mono text-[11px] text-brand-black/55 dark:text-brand-white/55">
                      {t("orderTrack.atTime", { date: dateStr, time: timeStr })}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </Y2KPanel>
      )}
    </>
  );
}
