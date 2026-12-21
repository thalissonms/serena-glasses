/**
 * Builder da política Content-Security-Policy por requisição com nonce dinâmico.
 * Em produção usa `'nonce-<val>' 'strict-dynamic'` (com fallback `'unsafe-inline'` para legados).
 */
export function buildCspHeader(nonce: string, isProd: boolean): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

  const scriptSrc = isProd
    ? `'self' 'nonce-${nonce}' 'strict-dynamic' 'unsafe-inline' https://sdk.mercadopago.com https://http2.mlstatic.com https://connect.facebook.net https://www.googletagmanager.com https://analytics.tiktok.com`
    : `'self' 'unsafe-eval' 'unsafe-inline' https://sdk.mercadopago.com https://http2.mlstatic.com https://connect.facebook.net https://www.googletagmanager.com https://analytics.tiktok.com`;

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://sdk.mercadopago.com https://http2.mlstatic.com",
    "font-src 'self' data: https://http2.mlstatic.com",
    `img-src 'self' data: blob: https://images.unsplash.com https://*.mercadopago.com https://*.mercadolibre.com https://*.mercadolivre.com https://*.mlstatic.com https://http2.mlstatic.com ${supabaseUrl} https://*.supabase.co https://www.facebook.com https://www.google-analytics.com https://analytics.tiktok.com`.replace(/\s+/g, " "),
    `media-src 'self' blob: ${supabaseUrl} https://*.supabase.co`.replace(/\s+/g, " "),
    `connect-src 'self' ${isProd ? "" : "ws: wss: "}https://api.mercadopago.com https://sdk.mercadopago.com https://*.mercadopago.com https://http2.mlstatic.com https://*.mercadolibre.com https://api.mercadolibre.com ${supabaseUrl} https://*.supabase.co wss://*.supabase.co https://viacep.com.br https://api.melhorenvio.com https://sandbox.melhorenvio.com https://www.facebook.com https://www.google-analytics.com https://analytics.google.com https://stats.g.doubleclick.net https://analytics.tiktok.com`.replace(/\s+/g, " "),
    "frame-src 'self' https://*.mercadopago.com https://*.mercadopago.com.br https://*.mercadolibre.com https://*.mercadolivre.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ];

  if (isProd) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
}
