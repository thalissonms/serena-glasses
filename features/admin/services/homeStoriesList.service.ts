/**
 * Service: homeStoriesList — consultas administrativas de stories da página inicial.
 */
import type { HomeStoryRow } from "@features/home/types/homeStory.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getHomeStoriesList(): Promise<HomeStoryRow[]> {
  const { data, error } = await getSupabaseServer()
    .from("home_stories")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as HomeStoryRow[];
}

export async function getHomeStoryById(id: string): Promise<HomeStoryRow | null> {
  const { data } = await getSupabaseServer()
    .from("home_stories")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return (data as HomeStoryRow | null) ?? null;
}
