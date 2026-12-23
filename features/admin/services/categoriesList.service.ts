/**
 * Service: categoriesList — consultas administrativas de categorias e subcategorias com contagem de produtos.
 *
 * Agrega product_count em memória sem queries N+1 e reutiliza helpers canônicos de @features/categories.
 *
 * Usado em: admin/categories/*, admin/products/*, admin/pages/home, api/admin/categories.
 */
import {
  groupSubcategories,
  getActiveCategoriesWithSubs,
  toCategoryRow,
} from "@features/categories/services/categoriesPublic.service";
import type { CategoryRow, CategoryWithSubs } from "@features/categories/types/category.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export { getActiveCategoriesWithSubs };

export interface CategoryWithProductCount extends CategoryRow {
  product_count: number;
}

export interface CategoryWithSubsAndCount extends CategoryWithSubs {
  product_count: number;
}

function buildProductCountMap(
  rows: { category_id: string | null }[] | null,
): Map<string, number> {
  const map = new Map<string, number>();
  for (const row of rows ?? []) {
    if (!row.category_id) continue;
    map.set(row.category_id, (map.get(row.category_id) ?? 0) + 1);
  }
  return map;
}

export async function getCategoriesList(): Promise<CategoryWithProductCount[]> {
  const db = getSupabaseServer();
  const [{ data, error }, { data: products }] = await Promise.all([
    db.from("categories").select("*").order("display_order", { ascending: true }),
    db.from("products").select("category_id"),
  ]);

  if (error) throw new Error(error.message);
  const countMap = buildProductCountMap(products);
  return (data ?? []).map((row) => ({
    ...toCategoryRow(row),
    product_count: countMap.get(row.id) ?? 0,
  }));
}

export async function getCategoriesWithSubs(): Promise<CategoryWithSubsAndCount[]> {
  const db = getSupabaseServer();
  const [
    { data: cats, error: catsErr },
    { data: subs, error: subsErr },
    { data: products },
  ] = await Promise.all([
    db.from("categories").select("*").order("display_order", { ascending: true }),
    db.from("subcategories").select("*").order("display_order", { ascending: true }),
    db.from("products").select("category_id"),
  ]);

  if (catsErr) throw new Error(catsErr.message);
  if (subsErr) throw new Error(subsErr.message);

  const countMap = buildProductCountMap(products);
  return groupSubcategories((cats ?? []).map(toCategoryRow), subs ?? []).map((cat) => ({
    ...cat,
    product_count: countMap.get(cat.id) ?? 0,
  }));
}

export async function getCategoryById(id: string): Promise<CategoryWithSubs | null> {
  const db = getSupabaseServer();
  const [{ data: cat, error: catErr }, { data: subs }] = await Promise.all([
    db.from("categories").select("*").eq("id", id).maybeSingle(),
    db
      .from("subcategories")
      .select("*")
      .eq("category_id", id)
      .order("display_order", { ascending: true }),
  ]);

  if (catErr || !cat) return null;
  return {
    ...toCategoryRow(cat),
    subcategories: subs ?? [],
  };
}
