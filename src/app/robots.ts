/**
 * Route: robots.ts — diretivas de indexação para crawlers via Next.js Metadata API.
 *
 * Libera o catálogo público, bloqueia rotas privadas/transacionais e aponta para o sitemap XML.
 *
 * Usado em: Next.js App Router (/robots.txt).
 */
import type { MetadataRoute } from "next";
import { siteConfig } from "@shared/config";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || siteConfig.openGraph.url).replace(/\/+$/, "");

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/admin/",
        "/api/",
        "/cart",
        "/checkout",
        "/checkout/",
        "/avaliar",
        "/avaliar/",
        "/manutencao",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
