/**
 * Util: effectiveInstallments — calcula teto efetivo de parcelamento do carrinho/pedido.
 *
 * Combina `maxInstallments` por produto com o limite global `site_settings.installments_bulk`.
 *
 * Usado em: useCheckoutPricing, createOrder.service, checkoutRetry.service.
 */
import type { SettingValue } from "@shared/schemas/siteSettings.schema";

export type InstallmentsBulkConfig = SettingValue<"installments_bulk">;

export interface InstallmentsItem {
  price: number;
  quantity: number;
  maxInstallments: number;
}

const HARD_CAP = 12;

export function computeEffectiveInstallments(
  items: InstallmentsItem[],
  bulk: InstallmentsBulkConfig | null,
): number {
  if (items.length === 0) return 1;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const maxItem = items.reduce((m, i) => Math.max(m, i.maxInstallments), 1);

  const maxBulk =
    bulk?.enabled && subtotal >= bulk.threshold_cents ? bulk.installments : 1;

  return Math.min(HARD_CAP, Math.max(maxItem, maxBulk));
}
