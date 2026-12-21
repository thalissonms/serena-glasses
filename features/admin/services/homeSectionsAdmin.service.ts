/**
 * Service: homeSectionsAdmin — consultas server-side das seções dinâmicas da Home para o admin.
 */
import type { HomeSection } from "@features/admin/types/homeSection/homeSection.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getAdminHomeSections(): Promise<HomeSection[]> {
  const { data } = await getSupabaseServer()
    .from("home_sections")
    .select("*, subcategories(name_pt), categories(name_pt)")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (data ?? []) as HomeSection[];
}

export async function getActiveHomeSectionTitles(): Promise<string[]> {
  const { data } = await getSupabaseServer()
    .from("home_sections")
    .select("title_pt")
    .eq("active", true)
    .order("display_order", { ascending: true });

  return (data ?? []).map((s: { title_pt: string }) => s.title_pt);
}
