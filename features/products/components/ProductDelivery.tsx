"use client";
/**
 * Component: ProductDelivery — bloco de garantias e envio no padrão Y2KPanel.
 *
 * Lista prazo de despacho, política de troca grátis e proteção UV400 com suporte às
 * escalas desktop e mobile da vitrine.
 *
 * Usado em: ProductPageContent e ProductMobileContent.
 */
import { PackageCheck, RefreshCcw, ShieldCheck, Truck } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Y2K_PANEL_TITLE_CLASS,
  Y2K_PANEL_TITLE_MOBILE_CLASS,
  Y2KPanel,
  Y2KPanelHeader,
} from "@shared/components/ui/Y2KPanel";

const DELIVERY_ITEMS = [
  { icon: PackageCheck, titleKey: "page.delivery.daily.title", descKey: "page.delivery.daily.desc" },
  { icon: RefreshCcw, titleKey: "page.delivery.exchange.title", descKey: "page.delivery.exchange.desc" },
  { icon: ShieldCheck, titleKey: "page.delivery.uv.title", descKey: "page.delivery.uv.desc" },
] as const;

export default function ProductDelivery({ size = "default" }: { size?: "default" | "mobile" }) {
  const { t } = useTranslation("products");
  const isMobile = size === "mobile";

  return (
    <Y2KPanel size={size}>
      <Y2KPanelHeader
        size={size}
        left={
          <div className="flex items-center gap-2">
            <Truck size={isMobile ? 16 : 18} className="shrink-0 text-brand-black" strokeWidth={2.5} aria-hidden="true" />
            <span className={isMobile ? Y2K_PANEL_TITLE_MOBILE_CLASS : Y2K_PANEL_TITLE_CLASS}>
              {t("page.delivery.sectionTitle")}
            </span>
          </div>
        }
      />

      <div className={isMobile ? "divide-y divide-brand-black/15 px-4 pb-2 dark:divide-brand-pink/20" : "divide-y divide-brand-black/15 px-5 pb-3 dark:divide-brand-pink/20"}>
        {DELIVERY_ITEMS.map(({ icon: Icon, titleKey, descKey }) => (
          <div key={titleKey} className={isMobile ? "flex items-start gap-3.5 py-3.5" : "flex items-start gap-3.5 py-4"}>
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border-2 border-brand-black/75 bg-brand-light-surface-0 shadow-[2px_2px_0px] shadow-brand-purple/40 dark:border-brand-pink/70 dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/40">
              <Icon size={16} className="text-brand-pink dark:text-brand-pink-light" strokeWidth={2.5} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-poppins text-sm leading-tight font-black tracking-wide text-brand-black uppercase dark:text-brand-white">
                {t(titleKey)}
              </p>
              <p className="mt-0.5 font-inter text-xs text-brand-black/65 dark:text-brand-white/70">
                {t(descKey)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Y2KPanel>
  );
}
