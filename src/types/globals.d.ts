/**
 * Types: globals — declarações globais do browser (`Window.MercadoPago`) e augmentation do `i18next`.
 *
 * Tipa o SDK v2 do Mercado Pago no `window` e habilita checagem de namespaces e chaves de tradução.
 *
 * Usado em: useMpCardToken e todas as chamadas `useTranslation` / `i18n.t` do projeto.
 */
import type { ptBR } from "@i18n/locales/pt-BR";

export interface MpCardTokenParams {
  cardNumber: string;
  cardholderName: string;
  cardExpirationMonth: string;
  cardExpirationYear: string;
  securityCode: string;
  identificationType: "CPF" | "CNPJ";
  identificationNumber: string;
}

export interface MpInstance {
  createCardToken: (params: MpCardTokenParams) => Promise<{ id: string }>;
  getPaymentMethods: (params: { bin: string }) => Promise<{ results: Array<{ id: string }> }>;
}

declare global {
  interface Window {
    MercadoPago?: new (publicKey: string, options?: { locale?: string }) => MpInstance;
  }
}

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "general";
    resources: typeof ptBR;
  }
}
