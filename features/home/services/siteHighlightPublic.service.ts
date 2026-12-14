/**
 * Service: siteHighlightPublic — lê o highlight ativo para a home pública.
 *
 * Server-only. Retorna imagens light/dark e position (posição entre seções).
 *
 * Usado em: src/app/(app)/(mobile)/page.tsx, DynamicHomeSections, SiteHighlight.
 */
import type { PublicSiteHighlight, SiteHighlightPublic } from "@features/home/types/siteHighlight.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export type { PublicSiteHighlight, SiteHighlightPublic };

export async function getPublicSiteHighlight(): Promise<SiteHighlightPublic | null> {
  const { data, error } = await getSupabaseServer()
    .from("site_highlight")
    .select("image_url_light, image_url_dark, position")
    .limit(1)
    .single();

  if (error || !data) return null;

  return {
    image_url_light: data.image_url_light,
    image_url_dark: data.image_url_dark,
    position: data.position,
  };
}
