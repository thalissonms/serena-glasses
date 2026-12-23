/**
 * Route: sitemap.ts — sitemap XML dinâmico da vitrine via Next.js Metadata API.
 *
 * Publica home, listagem do catálogo e produtos ativos consultados no Supabase com fallback seguro.
 *
 * Usado em: Next.js App Router (/sitemap.xml).
 */
import type { MetadataRoute } from "next";
import { siteConfig } from "@shared/config";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || siteConfig.openGraph.url).replace(/\/+$/, "");
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  try {
    const { data, error } = await getSupabaseServer()
      .from("products")
      .select("slug, updated_at")
      .eq("active", true)
      .order("updated_at", { ascending: false });

    if (error || !data) return staticEntries;

    const productEntries: MetadataRoute.Sitemap = data
      .filter((product) => Boolean(product.slug))
      .map((product) => ({
        url: `${baseUrl}/products/${encodeURIComponent(product.slug)}`,
        lastModified: product.updated_at ? new Date(product.updated_at) : now,
        changeFrequency: "weekly",
        priority: 0.8,
      }));

    return [...staticEntries, ...productEntries];
  } catch {
    return staticEntries;
  }
}
