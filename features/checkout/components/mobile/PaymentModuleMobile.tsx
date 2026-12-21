"use client";
/**
 * Component: PaymentModuleMobile — etapa de método de pagamento no wizard mobile.
 *
 * Exibe abas chanfradas para cartão, PIX e Boleto, campos de cartão com validação parcial
 * e banner de retry dentro de um painel Y2K mobile.
 *
 * Usado em: CheckoutMobileContent.
 */
import clsx from "clsx";
import { CreditCard, FileText, QrCode, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PaymentMethod } from "@features/checkout/consts/checkout.const";
import { useCheckoutForm } from "@features/checkout/providers/CheckoutFormProvider";
import { MAX_ATTEMPTS } from "@features/checkout/services/paymentRetry";
import { RHFMaskedInput, RHFTextInput } from "@shared/components/forms";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { SectionHeader } from "../SectionHeader";
import { MobileStepButton } from "./MobileStepButton";

interface PaymentModuleMobileProps {
  nextStep: () => void;
  retryCount: number | null;
  onRetry: () => void;
}

export function PaymentModuleMobile({
  nextStep,
  retryCount,
  onRetry,
}: PaymentModuleMobileProps) {
  const { watch, setValue, trigger } = useCheckoutForm();
  const { t } = useTranslation("checkout");
  const paymentMethod = watch("payment.method");

  const paymentTabs = [
    { key: PaymentMethod.Card, icon: CreditCard, label: t("payment.card") },
    { key: PaymentMethod.PIX, icon: QrCode, label: t("payment.pix") },
    { key: PaymentMethod.Boleto, icon: FileText, label: t("payment.boleto") },
  ];

  const isRetryMode = retryCount !== null && paymentMethod === PaymentMethod.Card;

  const handleContinue = async () => {
    if (paymentMethod === PaymentMethod.Card) {
      const valid = await trigger([
        "payment.cardNumber",
        "payment.cardName",
        "payment.cardExpiry",
        "payment.cardCvv",
      ]);
      if (!valid) return;
    }
    nextStep();
  };

  return (
    <Y2KPanel size="mobile">
      <Y2KPanelHeader
        size="mobile"
        left={<SectionHeader step={3} title={t("payment.title")} />}
      />

      <div className="px-3.5 pt-2 pb-5">
        <div className="mb-5 grid grid-cols-3 gap-1.5">
          {paymentTabs.map(({ key, icon: Icon, label }) => {
            const active = paymentMethod === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setValue("payment.method", key)}
                className={clsx(
                  "relative isolate flex cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-md border-2 py-2.5 font-mono text-[10px] font-extrabold tracking-wider uppercase transition-all duration-200",
                  active
                    ? "border-brand-black bg-brand-black/90 text-brand-pink shadow-[2px_2px_0px] shadow-brand-purple dark:border-brand-pink-light dark:bg-brand-purple dark:text-brand-white dark:shadow-brand-pink/80"
                    : "border-brand-black/75 bg-brand-light-surface-0 text-brand-black/80 shadow-[1px_1px_0px] shadow-brand-purple/25 dark:border-brand-pink/50 dark:bg-brand-dark-surface-0 dark:text-brand-white/80",
                )}
              >
                <span
                  aria-hidden="true"
                  className={clsx(
                    "pointer-events-none absolute top-0 left-0 z-0 h-[60%] w-[95%] rounded-t-sm rounded-br-lg",
                    active ? "bg-brand-white/15" : "bg-brand-white/25 dark:bg-brand-white/5",
                  )}
                />
                <Icon size={15} className="relative z-10 shrink-0" aria-hidden="true" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        {paymentMethod === PaymentMethod.Card && (
          <div className="flex flex-col gap-4">
            {isRetryMode && (
              <div className="flex items-center justify-between gap-3 rounded-md border-2 border-brand-warning bg-brand-yellow/25 px-3 py-2 dark:bg-brand-warning/20">
                <p className="font-poppins text-[11px] font-bold text-brand-black dark:text-brand-yellow">
                  Tentativa {retryCount} de {MAX_ATTEMPTS}.
                </p>
                <Y2KButton variant="ghost" size="sm" onClick={onRetry}>
                  <RefreshCw size={10} aria-hidden="true" />
                  Retry
                </Y2KButton>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4">
              <RHFMaskedInput
                name="payment.cardNumber"
                label={t("payment.cardNumber")}
                placeholder={t("payment.cardNumberPlaceholder")}
                pattern="#### #### #### ####"
                required
              />
              <RHFTextInput
                name="payment.cardName"
                label={t("payment.cardName")}
                placeholder={t("payment.cardNamePlaceholder")}
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <RHFMaskedInput
                  name="payment.cardExpiry"
                  label={t("payment.cardExpiry")}
                  placeholder={t("payment.cardExpiryPlaceholder")}
                  pattern="##/##"
                  required
                />
                <RHFTextInput
                  name="payment.cardCvv"
                  label={t("payment.cardCvv")}
                  placeholder="000"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {paymentMethod === PaymentMethod.PIX && (
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="flex h-32 w-32 items-center justify-center rounded-lg border-3 border-brand-black/80 bg-brand-light-surface-0 shadow-[3px_3px_0px] shadow-brand-purple dark:border-brand-pink dark:bg-brand-dark-surface-0 dark:shadow-brand-pink/80">
              <QrCode size={60} className="text-brand-pink dark:text-brand-pink-light" aria-hidden="true" />
            </div>
            <p className="max-w-xs text-center font-poppins text-sm text-brand-black/75 dark:text-brand-white/75">
              {t("payment.pixDescription")}
            </p>
            <div className="inline-flex items-center gap-2 rounded-md border-2 border-brand-success bg-brand-success/15 px-3 py-1.5 text-brand-success dark:bg-brand-success/20 dark:text-green-300">
              <span className="h-2 w-2 rounded-full bg-brand-success dark:bg-green-400" aria-hidden="true" />
              <span className="font-mono text-xs font-extrabold tracking-wider uppercase">
                {t("payment.pixDiscount")}
              </span>
            </div>
          </div>
        )}

        {paymentMethod === PaymentMethod.Boleto && (
          <div className="flex flex-col gap-3 py-3">
            <p className="font-poppins text-sm text-brand-black/80 dark:text-brand-white/80">
              {t("payment.boletoLeadIn")} <strong>{t("payment.boletoDueDays")}</strong>.{" "}
              {t("payment.boletoTrail")}
            </p>
            <div className="rounded-md border-2 border-brand-black/75 border-l-4 border-l-brand-pink bg-brand-light-surface-0 px-3.5 py-2.5 dark:border-brand-pink/60 dark:border-l-brand-pink dark:bg-brand-dark-surface-0">
              <p className="font-poppins text-xs text-brand-black/70 dark:text-brand-white/75">
                {t("payment.boletoNote")}
              </p>
            </div>
          </div>
        )}

        <div className="mt-6">
          <MobileStepButton onClick={handleContinue}>{t("actions.continue")}</MobileStepButton>
        </div>
      </div>
    </Y2KPanel>
  );
}
