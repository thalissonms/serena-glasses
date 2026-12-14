/**
 * Util: centsToDisplay — formata valor inteiro em centavos para string decimal PT-BR.
 *
 * Converte centavos para string com vírgula decimal (ex.: 19990 -> "199,90").
 *
 * Usado em: useProductDetailsForm, CouponFormClient.
 */
export function centsToDisplay(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}
