/**
 * Service: homeSectionsAdmin — consultas server-side das seções dinâmicas da Home para o admin.
 *
 * Carrega relações de categoria, subcategoria e produtos manuais ordenados por posição no SSR.
 *
 * Usado em: src/app/admin/(app)/pages/home/page.tsx e src/app/admin/(app)/banners/page.tsx.
 */
import type { HomeSection } from "@features/admin/types/homeSection/homeSection.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getAdminHomeSections(): Promise<HomeSection[]> {
  const { data } = await getSupabaseServer()
    .from("home_sections")
    .select(
      "*, subcategories(name_pt), categories(name_pt), home_section_products(product_id, position)",
    )
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  return ((data ?? []) as HomeSection[]).map((section) => ({
    ...section,
    home_section_products: section.home_section_products
      ? [...section.home_section_products].sort((a, b) => a.position - b.position)
      : [],
  }));
}

export async function getActiveHomeSectionTitles(): Promise<string[]> {
  const { data } = await getSupabaseServer()
    .from("home_sections")
    .select("title_pt")
    .eq("active", true)
    .order("display_order", { ascending: true });

  return (data ?? []).map((s: { title_pt: string }) => s.title_pt);
}
