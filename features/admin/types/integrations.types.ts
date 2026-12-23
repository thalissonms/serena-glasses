/**
 * Types: integrations — contratos de dados das páginas de integrações no painel admin.
 *
 * Define apenas metadados operacionais não-sensíveis, flags booleanas de env vars,
 * resumos de pedidos e previews HTML renderizados server-side.
 *
 * Usado em: integrations.service.ts e componentes em features/admin/components/integrations/.
 */

export interface MelhorEnvioPackageConfig {
  widthCm: number;
  heightCm: number;
  lengthCm: number;
  weightG: number;
}

export interface MelhorEnvioIntegrationInfo {
  envLabel: "PRODUÇÃO" | "SANDBOX";
  baseUrl: string;
  webhookUrl: string;
  webhookSecretConfigured: boolean;
  storeCepConfigured: boolean;
  freeShippingCities: string[];
  services: string[];
  pkg: MelhorEnvioPackageConfig;
}

export interface MercadoPagoOrderSummary {
  id: string;
  orderNumber: string;
  mpPaymentId: string | null;
  paymentMethod: string;
  status: string;
  paymentError: string | null;
  createdAt: string | null;
}

export interface MercadoPagoIntegrationInfo {
  isSandbox: boolean;
  envVars: {
    accessTokenConfigured: boolean;
    publicKeyConfigured: boolean;
    webhookSecretConfigured: boolean;
  };
  rules: {
    pixDiscountPercent: number;
    maxCardAttempts: number;
    pixExpirationLabel: string;
    boletoExpirationLabel: string;
  };
  webhookUrl: string;
  recentOrders: MercadoPagoOrderSummary[];
}

export interface EmailTemplatePreview {
  id: string;
  label: string;
  subject: string;
  html: string;
}

export interface EmailIntegrationInfo {
  resendApiKeyConfigured: boolean;
  resendFromEmailConfigured: boolean;
  templates: EmailTemplatePreview[];
}
