"use client";
/**
 * Component: AddressModule — etapa de endereço e cotação de frete no checkout desktop.
 *
 * Gerencia busca de CEP com autofill, trava de campos preenchidos e seleção de frete
 * dentro de um painel chanfrado Y2K.
 *
 * Usado em: CheckoutContentPage.
 */
import { useTranslation } from "react-i18next";
import { RHFCEPInput, RHFSelectInput, RHFTextInput } from "@shared/components/forms";
import { Y2KButton } from "@shared/components/ui/Y2KButton";
import { Y2KPanel, Y2KPanelHeader } from "@shared/components/ui/Y2KPanel";
import { BRAZILIAN_STATE_OPTIONS } from "@shared/location/location.const";
import { useAddressLogic } from "../hooks/useAddressLogic";
import { SectionHeader } from "./SectionHeader";
import { ShippingOptions } from "./ShippingOptions";

export function AddressModule() {
  const { t } = useTranslation("checkout");
  const {
    lockedFields,
    showAddressBody,
    cepLoading,
    cepError,
    handleFetch,
    retryQuote,
    quoteOptions,
    quoteLoading,
    quoteError,
    canSearch,
  } = useAddressLogic();

  return (
    <Y2KPanel>
      <Y2KPanelHeader left={<SectionHeader step={2} title={t("address.title")} />} />
      <div className="grid grid-cols-1 gap-4 px-5 pt-2 pb-6 sm:grid-cols-2">
        <div className="flex max-w-md items-start gap-2 sm:col-span-2">
          <RHFCEPInput
            name="address.cep"
            label={t("address.cep")}
            required
            className="min-w-0 flex-1"
          />
          <Y2KButton
            type="button"
            variant="secondary"
            size="sm"
            loading={cepLoading}
            disabled={!canSearch}
            onClick={handleFetch}
            className="mt-[22px] h-11 shrink-0"
          >
            {cepLoading ? t("address.searching") : t("address.searchCep")}
          </Y2KButton>
        </div>

        {showAddressBody && (
          <>
            {cepError && (
              <p className="font-poppins text-sm font-semibold text-brand-danger sm:col-span-2 dark:text-red-400">
                {cepError}
              </p>
            )}
            <RHFTextInput
              name="address.street"
              label={t("address.street")}
              placeholder={t("address.streetPlaceholder")}
              required
              className="block sm:col-span-2"
              disabled={lockedFields.has("street")}
            />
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
            <RHFTextInput
              name="address.neighborhood"
              label={t("address.neighborhood")}
              placeholder={t("address.neighborhoodPlaceholder")}
              required
              disabled={lockedFields.has("neighborhood")}
            />
            <RHFTextInput
              name="address.city"
              label={t("address.city")}
              placeholder={t("address.cityPlaceholder")}
              required
              disabled={lockedFields.has("city")}
            />
            <RHFSelectInput
              name="address.state"
              label={t("address.state")}
              options={[
                { value: "", label: t("address.statePlaceholder") },
                ...BRAZILIAN_STATE_OPTIONS,
              ]}
              required
              disabled={lockedFields.has("state")}
            />
            <ShippingOptions
              options={quoteOptions}
              loading={quoteLoading}
              error={quoteError}
              onRetry={retryQuote}
            />
          </>
        )}
      </div>
    </Y2KPanel>
  );
}
