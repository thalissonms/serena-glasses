"use client";
/**
 * Component: InstallmentsModuleMobile — etapa de parcelamento no wizard mobile.
 *
 * Calcula opções de parcelas conforme `maxInstallments` e renderiza select RHF em um
 * painel chanfrado Y2K mobile.
 *
 * Usado em: CheckoutMobileContent.
 */
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useCheckoutForm } from "@features/checkout/providers/CheckoutFormProvider";
import { formatPrice } from "@features/products/utils/formatPrice";
import { RHFSelectInput } from "@shared/components/forms";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { SectionHeader } from "../SectionHeader";
import { MobileStepButton } from "./MobileStepButton";

interface InstallmentsModuleMobileProps {
  nextStep: () => void;
  subtotal: number;
  maxInstallments: number;
}

export function InstallmentsModuleMobile({
  nextStep,
  subtotal,
  maxInstallments,
}: InstallmentsModuleMobileProps) {
  const { t } = useTranslation("checkout");
  const { setValue } = useCheckoutForm();

  useEffect(() => {
    if (maxInstallments <= 1) {
      setValue("payment.installments", "1");
    }
  }, [maxInstallments, setValue]);

  const installmentsOptions = Array.from(
    { length: maxInstallments },
    (_, i) => i + 1,
  ).map((n) => ({
    value: String(n),
    label: t("payment.installmentOption", {
      count: n,
      price: formatPrice(Math.ceil(subtotal / n)),
    }),
  }));

  return (
    <Y2KPanel size="mobile">
      <Y2KPanelHeader
        size="mobile"
        left={<SectionHeader step={5} title={t("payment.installments")} />}
      />
      <div className="flex flex-col gap-4 px-3.5 pt-2 pb-5">
        <RHFSelectInput
          name="payment.installments"
          label={t("payment.installments")}
          options={installmentsOptions}
          required
        />
        <MobileStepButton onClick={nextStep}>{t("actions.continue")}</MobileStepButton>
      </div>
    </Y2KPanel>
  );
}
