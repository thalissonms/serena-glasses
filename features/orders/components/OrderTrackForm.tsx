"use client";
/**
 * Component: OrderTrackForm — formulário Y2K de consulta pública de pedidos.
 *
 * Exibe título via PageTitle e campos de número do pedido e e-mail com labels acessíveis
 * dentro de um painel chanfrado da vitrine.
 *
 * Usado em: src/app/(app)/order/track/page.tsx.
 */
import { PackageSearch, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { InputLabel, inputCls } from "@shared/components/forms/inputs/_shared";
import PageTitle from "@shared/components/ui/PageTitle";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";

interface OrderTrackFormProps {
  defaultOrder?: string;
  defaultEmail?: string;
  notFound?: boolean;
}

export default function OrderTrackForm({
  defaultOrder,
  defaultEmail,
  notFound,
}: OrderTrackFormProps) {
  const { t } = useTranslation("general");

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-8 text-center">
        <PageTitle title={t("orderTrack.heading")} />
        <p className="mt-2 font-poppins text-sm font-medium text-brand-black/70 dark:text-brand-white/75">
          {t("orderTrack.subheading")}
        </p>
      </div>

      <Y2KPanel className="mx-auto w-full max-w-lg">
        <Y2KPanelHeader
          left={
            <div className="flex items-center gap-2">
              <PackageSearch size={18} className="text-brand-black" aria-hidden="true" />
              <span className="font-poppins text-sm font-black tracking-wider text-brand-black uppercase">
                {t("orderTrack.trackingTitle")}
              </span>
            </div>
          }
        />

        <form action="/order/track" method="get" className="flex flex-col gap-4 px-6 pt-3 pb-6">
          <div>
            <InputLabel htmlFor="order-track-number" label={t("orderTrack.orderNumberLabel")} />
            <input
              id="order-track-number"
              name="order"
              defaultValue={defaultOrder}
              placeholder="SRN-XXXXXXXX"
              autoComplete="off"
              className={inputCls(
                undefined,
                "font-mono font-bold uppercase tracking-widest placeholder:font-inter placeholder:font-normal placeholder:normal-case placeholder:tracking-normal",
              )}
            />
          </div>

          <div>
            <InputLabel htmlFor="order-track-email" label={t("orderTrack.emailLabel")} />
            <input
              id="order-track-email"
              name="email"
              type="email"
              defaultValue={defaultEmail}
              placeholder={t("orderTrack.emailPlaceholder")}
              className={inputCls()}
            />
          </div>

          {notFound && (
            <p
              role="alert"
              className="rounded-md border-2 border-brand-danger bg-brand-danger/10 px-4 py-3 font-poppins text-sm font-semibold text-brand-danger shadow-[2px_2px_0px] shadow-brand-danger/30 dark:border-red-500/70 dark:bg-red-950/50 dark:text-red-300"
            >
              {t("orderTrack.notFound")}
            </p>
          )}

          <Y2KButton type="submit" variant="primary" size="lg" fullWidth className="mt-1">
            <Search size={14} aria-hidden="true" />
            {t("orderTrack.searchButton")}
          </Y2KButton>
        </form>
      </Y2KPanel>
    </div>
  );
}
