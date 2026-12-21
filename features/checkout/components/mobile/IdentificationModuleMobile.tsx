"use client";
/**
 * Component: IdentificationModuleMobile — etapa de identificação no wizard mobile.
 *
 * Valida nome, CPF, e-mail e telefone dentro de um painel chanfrado Y2K mobile.
 *
 * Usado em: CheckoutMobileContent.
 */
import { useTranslation } from "react-i18next";
import { useCheckoutForm } from "@features/checkout/providers/CheckoutFormProvider";
import { RHFCPFInput, RHFPhoneInput, RHFTextInput } from "@shared/components/forms";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { SectionHeader } from "../SectionHeader";
import { MobileStepButton } from "./MobileStepButton";

interface IdentificationModuleMobileProps {
  nextStep: () => void;
}

export function IdentificationModuleMobile({ nextStep }: IdentificationModuleMobileProps) {
  const { t } = useTranslation("checkout");
  const { trigger } = useCheckoutForm();

  const handleContinue = async () => {
    const valid = await trigger("identification");
    if (valid) nextStep();
  };

  return (
    <Y2KPanel size="mobile">
      <Y2KPanelHeader
        size="mobile"
        left={<SectionHeader step={2} title={t("identification.title")} />}
      />
      <div className="grid grid-cols-1 gap-4 px-3.5 pt-2 pb-5">
        <RHFTextInput
          name="identification.fullName"
          label={t("identification.fullName")}
          placeholder={t("identification.fullNamePlaceholder")}
          required
        />
        <RHFCPFInput name="identification.cpf" label={t("identification.cpf")} required />
        <RHFTextInput
          name="identification.email"
          label={t("identification.email")}
          type="email"
          placeholder={t("identification.emailPlaceholder")}
          required
        />
        <RHFPhoneInput name="identification.phone" label={t("identification.phone")} required />
        <div className="mt-2">
          <MobileStepButton onClick={handleContinue}>{t("actions.continue")}</MobileStepButton>
        </div>
      </div>
    </Y2KPanel>
  );
}
