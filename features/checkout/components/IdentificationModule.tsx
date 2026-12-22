"use client";
/**
 * Component: IdentificationModule — etapa de dados pessoais no checkout desktop.
 *
 * Agrupa campos RHF de nome, CPF, e-mail e celular em um painel chanfrado Y2K.
 *
 * Usado em: CheckoutContentPage.
 */
import { useTranslation } from "react-i18next";
import { RHFCPFInput, RHFPhoneInput, RHFTextInput } from "@shared/components/forms";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { SectionHeader } from "./SectionHeader";

export function IdentificationModule({ nextStep }: { nextStep?: () => void }) {
  const { t } = useTranslation("checkout");
  void nextStep;

  return (
    <Y2KPanel>
      <Y2KPanelHeader left={<SectionHeader step={1} title={t("identification.title")} />} />
      <div className="grid grid-cols-1 gap-4 px-5 pt-2 pb-6 sm:grid-cols-2">
        <RHFTextInput
          name="identification.fullName"
          label={t("identification.fullName")}
          placeholder={t("identification.fullNamePlaceholder")}
          required
          className="sm:col-span-2"
        />
        <RHFCPFInput name="identification.cpf" label={t("identification.cpf")} required />
        <RHFTextInput
          name="identification.email"
          label={t("identification.email")}
          type="email"
          placeholder={t("identification.emailPlaceholder")}
          required
        />
        <RHFPhoneInput
          name="identification.phone"
          label={t("identification.phone")}
          required
          className="sm:col-span-2"
        />
      </div>
    </Y2KPanel>
  );
}
