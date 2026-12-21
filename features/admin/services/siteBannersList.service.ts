/**
 * Service: siteBannersList — consultas de banners do topo no painel admin e storefront.
 */
import type { SiteBannerRow } from "@features/home/types/siteBanner.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getSiteBannersList(): Promise<SiteBannerRow[]> {
  const { data, error } = await getSupabaseServer()
    .from("site_banners")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as SiteBannerRow[];
}

export async function getSiteBannerById(id: string): Promise<SiteBannerRow | null> {
  const { data } = await getSupabaseServer()
    .from("site_banners")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return (data as SiteBannerRow | null) ?? null;
}

export async function getActiveSiteBanners(): Promise<SiteBannerRow[]> {
  const { data, error } = await getSupabaseServer()
    .from("site_banners")
    .select("*")
    .eq("active", true)
    .order("display_order", { ascending: true });

  if (error) throw new Error(error.message);

  const now = Date.now();
  return ((data ?? []) as SiteBannerRow[]).filter((b) => {
    const startsOk = !b.starts_at || new Date(b.starts_at).getTime() <= now;
    const endsOk = !b.ends_at || new Date(b.ends_at).getTime() > now;
    return startsOk && endsOk;
  });
}
