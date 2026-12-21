"use client";
/**
 * Component: CouponModuleMobile — etapa opcional de cupom no wizard mobile.
 *
 * Envolve CouponInput e botão de avanço dentro de um painel chanfrado Y2K mobile.
 *
 * Usado em: CheckoutMobileContent.
 */
import { useTranslation } from "react-i18next";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import CouponInput from "../CouponInput";
import { SectionHeader } from "../SectionHeader";
import { MobileStepButton } from "./MobileStepButton";

interface CouponModuleMobileProps {
  nextStep: () => void;
}

export function CouponModuleMobile({ nextStep }: CouponModuleMobileProps) {
  const { t } = useTranslation("checkout");

  return (
    <Y2KPanel size="mobile">
      <Y2KPanelHeader
        size="mobile"
        left={<SectionHeader step={4} title={t("coupon.title")} />}
      />
      <div className="flex flex-col gap-4 px-3.5 pt-2 pb-5">
        <CouponInput />
        <p className="text-center font-poppins text-xs text-brand-black/65 dark:text-brand-white/70">
          {t("coupon.optionalHint")}
        </p>
        <MobileStepButton onClick={nextStep}>{t("actions.continue")}</MobileStepButton>
      </div>
    </Y2KPanel>
  );
}
