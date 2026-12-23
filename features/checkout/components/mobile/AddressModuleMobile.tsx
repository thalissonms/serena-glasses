"use client";
/**
 * Component: AddressModuleMobile — etapa de endereço e cotação de frete no wizard mobile.
 *
 * Valida a subseção `address` antes de avançar para a etapa de pagamento, apresentando
 * busca de CEP alinhada e cartão de endereço resolvido no visual Y2K mobile.
 *
 * Usado em: CheckoutMobileContent.
 */
import Image from "next/image";
import clsx from "clsx";
import { MapPin, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCheckoutForm } from "@features/checkout/providers/CheckoutFormProvider";
import { RHFCEPInput, RHFSelectInput, RHFTextInput } from "@shared/components/forms";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { y2kToast } from "@shared/lib/y2kToast";
import { BRAZILIAN_STATE_OPTIONS } from "@shared/location/location.const";
import { useAddressLogic } from "../../hooks/useAddressLogic";
import { ShippingOptions } from "../ShippingOptions";
import { SectionHeaderMobile } from "./SectionHeaderMobile";

interface AddressModuleMobileProps {
  nextStep: () => void;
}

export function AddressModuleMobile({ nextStep }: AddressModuleMobileProps) {
  const { t } = useTranslation("checkout");
  const {
    street,
    neighborhood,
    city,
    state,
    number,
    cepLoading,
    cepError,
    handleFetch,
    retryQuote,
    quoteOptions,
    quoteLoading,
    quoteError,
    canSearch,
    showAddressBody,
    showStreetInput,
    showNeighborhoodInput,
    showCityInput,
    showStateInput,
  } = useAddressLogic();

  const { trigger } = useCheckoutForm();

  const handleShippingSelected = async () => {
    const valid = await trigger("address");
    if (valid) {
      nextStep();
    } else {
      y2kToast.error(t("address.fillRequired"));
    }
  };

  return (
    <Y2KPanel size="mobile">
      <Y2KPanelHeader
        size="mobile"
        left={<SectionHeaderMobile step={1} title={t("address.title")} />}
      />

      <div className="flex flex-col gap-4 px-3.5 pt-2 pb-5">
        <div className="flex flex-col gap-1">
          <div className="flex items-start gap-2">
            <RHFCEPInput
              name="address.cep"
              label={t("address.cep")}
              required
              className="min-w-0 flex-1"
            />
            <button
              type="button"
              onClick={handleFetch}
              disabled={!canSearch}
              aria-label={t("address.searchCep")}
              className="group relative isolate mt-[22px] flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-md border-2 border-brand-black bg-brand-pink text-brand-white shadow-[2px_2px_0px] shadow-brand-purple transition-all duration-200 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 dark:border-brand-pink-light dark:bg-brand-purple dark:shadow-brand-pink/70"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 z-0 h-[70%] w-[94%] rounded-t-sm rounded-br-lg bg-brand-white/25"
              />
              {cepLoading ? (
                <Image
                  src="/loaders/sparkles-loader.gif"
                  width={28}
                  height={28}
                  alt=""
                  className="relative z-10"
                />
              ) : (
                <Search size={20} strokeWidth={3} className="relative z-10" aria-hidden="true" />
              )}
            </button>
          </div>
          <div className="flex justify-end pr-13">
            <a
              href="https://buscacepinter.correios.com.br/app/endereco/index.php"
              target="_blank"
              rel="noopener noreferrer"
              className="font-poppins text-xs font-bold text-brand-pink underline decoration-brand-pink/40 underline-offset-2 transition-colors hover:text-brand-purple dark:text-brand-pink-light"
            >
              {t("address.unknownCep")}
            </a>
          </div>
        </div>

        {cepError && (
          <p className="font-poppins text-xs font-semibold text-brand-danger dark:text-red-400">
            {cepError}
          </p>
        )}

        {showAddressBody && (
          <>
            <div className="flex items-center gap-3 rounded-md border-2 border-brand-black/80 bg-brand-light-surface-0 px-3 py-3 text-brand-black shadow-[2px_2px_0px] shadow-brand-purple/40 dark:border-brand-pink/80 dark:bg-brand-dark-surface-0 dark:text-brand-white dark:shadow-brand-pink/40">
              <MapPin
                size={22}
                strokeWidth={2.5}
                className="shrink-0 text-brand-pink dark:text-brand-pink-light"
                aria-hidden="true"
              />
              <span className="font-poppins text-sm leading-snug font-semibold tracking-tight">
                {[street, neighborhood, city, state].filter(Boolean).join(", ")}
              </span>
            </div>

            {showStreetInput && (
              <RHFTextInput
                name="address.street"
                label={t("address.street")}
                placeholder={t("address.streetPlaceholder")}
                required
              />
            )}
            <RHFTextInput
              name="address.number"
              label={t("address.number")}
              placeholder={t("address.numberPlaceholder")}
              required
            />
            <RHFTextInput
              name="address.complement"
              label={t("address.complement")}
              placeholder={t("address.complementPlaceholder")}
            />
            {showNeighborhoodInput && (
              <RHFTextInput
                name="address.neighborhood"
                label={t("address.neighborhood")}
                placeholder={t("address.neighborhoodPlaceholder")}
                required
              />
            )}
            {showCityInput && (
              <RHFTextInput
                name="address.city"
                label={t("address.city")}
                placeholder={t("address.cityPlaceholder")}
                required
              />
            )}
            {showStateInput && (
              <RHFSelectInput
                name="address.state"
                label={t("address.state")}
                options={[
                  { value: "", label: t("address.statePlaceholder") },
                  ...BRAZILIAN_STATE_OPTIONS,
                ]}
                required
              />
            )}

            <fieldset
              disabled={!(number ?? "").trim()}
              className={clsx(
                "min-w-0 border-0 p-0 pt-1 pb-1 m-0",
                !(number ?? "").trim() && "opacity-50",
              )}
            >
              <ShippingOptions
                options={quoteOptions}
                loading={quoteLoading}
                error={quoteError}
                onSelect={handleShippingSelected}
                onRetry={retryQuote}
              />
            </fieldset>
          </>
        )}
      </div>
    </Y2KPanel>
  );
}
