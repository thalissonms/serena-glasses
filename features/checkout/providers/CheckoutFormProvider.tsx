"use client";
/**
 * Provider: CheckoutFormProvider — provê contexto React Hook Form com validação Zod para o checkout.
 *
 * Inicializa defaultValues de identificação, endereço e pagamento e exporta useCheckoutForm().
 *
 * Usado em: src/app/(app)/checkout/page.tsx, src/app/@modal/(.)checkout/page.tsx.
 */
import { type ReactNode } from "react";
import Script from "next/script";
import { useForm, FormProvider, useFormContext } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { buildCheckoutSchema } from "@features/checkout/schemas/checkout.schemas";
import type { CheckoutFormData } from "@features/checkout/types/checkout.types";
import { PaymentMethod } from "@features/checkout/consts/checkout.const";

const DEFAULT_VALUES: CheckoutFormData = {
  identification: {
    fullName: "",
    cpf: "",
    email: "",
    phone: "",
  },
  address: {
    cep: "",
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "" as CheckoutFormData["address"]["state"],
  },
  payment: {
    method: PaymentMethod.Card,
    cardNumber: "",
    cardName: "",
    cardExpiry: "",
    cardCvv: "",
    installments: "1",
  },
};

export function useCheckoutForm() {
  return useFormContext<CheckoutFormData>();
}

interface CheckoutFormProviderProps {
  children: ReactNode;
}

export function CheckoutFormProvider({ children }: CheckoutFormProviderProps) {
  const { t } = useTranslation("checkout");

  const methods = useForm<CheckoutFormData>({
    resolver: zodResolver(buildCheckoutSchema(t)),
    defaultValues: DEFAULT_VALUES,
    mode: "onBlur",
  });

  return (
    <FormProvider {...methods}>
      <Script
        id="mercadopago-sdk-v2"
        src="https://sdk.mercadopago.com/js/v2"
        strategy="afterInteractive"
      />
      {children}
    </FormProvider>
  );
}
