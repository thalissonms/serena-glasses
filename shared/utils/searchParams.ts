/**
 * Util: searchParams — normaliza valores string | string[] | undefined recebidos do App Router.
 *
 * Previne exceções de runtime quando query params são repetidos na URL.
 *
 * Usado em: páginas server-side (/order/track, /search, /products, /checkout/success, /admin/orders).
 */

export function firstSearchParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
