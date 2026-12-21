/**
 * Service: categoriesList — consultas administrativas de categorias e subcategorias.
 *
 * Reutiliza getActiveCategoriesWithSubs e helpers canônicos de @features/categories.
 *
 * Usado em: admin/categories/*, categorias API.
 */
import {
  groupSubcategories,
  getActiveCategoriesWithSubs,
  toCategoryRow,
} from "@features/categories/services/categoriesPublic.service";
import type { CategoryRow, CategoryWithSubs } from "@features/categories/types/category.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export { getActiveCategoriesWithSubs };

export async function getCategoriesList(): Promise<CategoryRow[]> {
  const { data, error } = await getSupabaseServer()
    .from("categories")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []).map(toCategoryRow);
}

export async function getCategoriesWithSubs(): Promise<CategoryWithSubs[]> {
  const db = getSupabaseServer();
  const [{ data: cats, error: catsErr }, { data: subs, error: subsErr }] = await Promise.all([
    db.from("categories").select("*").order("display_order", { ascending: true }),
    db.from("subcategories").select("*").order("display_order", { ascending: true }),
  ]);

  if (catsErr) throw new Error(catsErr.message);
  if (subsErr) throw new Error(subsErr.message);

  return groupSubcategories((cats ?? []).map(toCategoryRow), subs ?? []);
}

export async function getCategoryById(id: string): Promise<CategoryWithSubs | null> {
  const db = getSupabaseServer();
  const [{ data: cat, error: catErr }, { data: subs }] = await Promise.all([
    db.from("categories").select("*").eq("id", id).maybeSingle(),
    db.from("subcategories").select("*").eq("category_id", id).order("display_order", { ascending: true }),
  ]);

  if (catErr || !cat) return null;
  return {
    ...toCategoryRow(cat),
    subcategories: subs ?? [],
  };
}
