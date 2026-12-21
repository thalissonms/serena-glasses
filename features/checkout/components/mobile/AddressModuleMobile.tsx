/**
 * Component: AddressModuleMobile — etapa de endereço e cotação de frete no wizard mobile.
 *
 * Valida a subseção `address` antes de avançar para a seleção de método de pagamento.
 *
 * Usado em: CheckoutMobileContent.
 */
"use client";

import { useTranslation } from "react-i18next";
import Image from "next/image";
import clsx from "clsx";
import { MapPin, Search } from "lucide-react";
import { BRAZILIAN_STATE_OPTIONS } from "@shared/location/location.const";
import {
  RHFTextInput,
  RHFCEPInput,
  RHFSelectInput,
} from "@shared/components/forms";
import { useCheckoutForm } from "@features/checkout/providers/CheckoutFormProvider";
import { ShippingOptions } from "../ShippingOptions";
import { SectionHeaderMobile } from "./SectionHeaderMobile";
import { y2kToast } from "@shared/lib/y2kToast";
import { useAddressLogic } from "../../hooks/useAddressLogic";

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
    <div className="p-6 transition-colors">
      <SectionHeaderMobile step={1} title={t("address.title")} />
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-start gap-2">
            <RHFCEPInput
              name="address.cep"
              label={t("address.cep")}
              required
              className="flex-1 min-w-0"
            />
            <button
              type="button"
              onClick={handleFetch}
              disabled={!canSearch}
              aria-label={t("address.searchCep")}
              className={clsx(
                "mt-[22px] h-11 w-11 shrink-0 flex items-center justify-center bg-brand-pink dark:bg-brand-pink-bg-dark shadow-[4px_4px_0px] shadow-brand-black dark:shadow-brand-blue border-2 border-brand-black dark:border-brand-pink-light text-white dark:text-brand-pink-light active:shadow-[0.5px_0.5px_0] transition-all duration-300 cursor-pointer disabled:opacity-50",
              )}
            >
              {cepLoading ? (
                <Image
                  src="/loaders/sparkles-loader.gif"
                  width={32}
                  height={32}
                  alt=""
                />
              ) : (
                <Search size={22} strokeWidth={3} className="text-white" />
              )}
            </button>
          </div>
          <div className="flex justify-end pr-13">
            <a
              href="https://buscacepinter.correios.com.br/app/endereco/index.php"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-brand-pink/90 hover:text-brand-pink"
            >
              {t("address.unknownCep")}
            </a>
          </div>
        </div>

        {cepError && <p className="text-sm text-red-500">{cepError}</p>}

        {showAddressBody && (
          <>
            <div className="flex items-center gap-3 px-3 font-semibold bg-white dark:bg-[#1a1a1a] text-black dark:text-white shadow-[4px_4px_0px] shadow-brand-black dark:shadow-brand-pink border-2 border-black dark:border-brand-pink py-3">
              <MapPin
                size={30}
                strokeWidth={2}
                className="text-brand-pink shrink-0"
              />
              <span className="tracking-tight text-sm">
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

            <div
              aria-disabled={!(number ?? "").trim()}
              className={clsx(
                !(number ?? "").trim() && "opacity-50 pointer-events-none",
              )}
            >
              <ShippingOptions
                options={quoteOptions}
                loading={quoteLoading}
                error={quoteError}
                onSelect={handleShippingSelected}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
