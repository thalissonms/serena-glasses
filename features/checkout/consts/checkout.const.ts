/**
 * Const: checkout — constantes e união de métodos de pagamento do checkout.
 *
 * Substitui enum TypeScript por objeto const + union literal tree-shakable.
 *
 * Usado em: schemas, providers, componentes e API de checkout.
 */
export const PaymentMethod = {
  Card: "card",
  PIX: "pix",
  Boleto: "boleto",
} as const;

export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];
