/**
 * Const: installmentsOptions — opções de parcelamento máximo (1x a 12x) para selects.
 *
 * Gera opções estruturadas de 1 até 12 parcelas para configuração por produto.
 *
 * Usado em: ProductCreateForm, ProductDetailsTab.
 */
export const INSTALLMENTS_OPTIONS = [
  { value: "1", label: "1x (sem parcelamento)" },
  ...Array.from({ length: 11 }, (_, i) => ({
    value: String(i + 2),
    label: `até ${i + 2}x`,
  })),
];
