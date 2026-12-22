/**
 * Const: checkout — constantes, cálculo de desconto PIX e união de métodos de pagamento.
 *
 * Substitui enum TypeScript por objeto const + union literal tree-shakable e centraliza a
 * alíquota de 5% aplicada no PIX tanto na UI quanto na validação server-side.
 *
 * Usado em: schemas, providers, componentes e API de checkout.
 */
export const PaymentMethod = {
  Card: "card",
  PIX: "pix",
  Boleto: "boleto",
} as const;

export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];

export const PIX_DISCOUNT_RATE = 0.05;

export function calculatePixDiscount(subtotalAfterCouponCents: number): number {
  return Math.round(Math.max(0, subtotalAfterCouponCents) * PIX_DISCOUNT_RATE);
}
