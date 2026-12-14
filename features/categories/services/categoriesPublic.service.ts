/**
 * Service: categoriesPublic — consultas públicas de categorias e subcategorias ativas.
 *
 * Rompe dependência indevida da camada shared/navigation com features/admin.
 *
 * Usado em: shared/navigation/components/Nav, src/app/api/categories, categoriesList.service.
 */
import {
  isCategoryKind,
  type CategoryRow,
  type CategoryWithSubs,
  type SubcategoryRow,
} from "@features/categories/types/category.types";
import type { Tables } from "@shared/lib/supabase/database.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export function toCategoryRow(row: Tables<"categories">): CategoryRow {
  return {
    id: row.id,
    slug: row.slug,
    name_pt: row.name_pt,
    name_en: row.name_en,
    name_es: row.name_es,
    icon_name: row.icon_name,
    kind: isCategoryKind(row.kind) ? row.kind : "category",
    href_override: row.href_override,
    display_order: row.display_order,
    active: row.active,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function groupSubcategories(
  cats: CategoryRow[],
  subs: SubcategoryRow[],
): CategoryWithSubs[] {
  const subsMap = new Map<string, SubcategoryRow[]>();
  for (const sub of subs) {
    const list = subsMap.get(sub.category_id) ?? [];
    list.push(sub);
    subsMap.set(sub.category_id, list);
  }
  return cats.map((cat) => ({
    ...cat,
    subcategories: subsMap.get(cat.id) ?? [],
  }));
}

export async function getActiveCategoriesWithSubs(): Promise<CategoryWithSubs[]> {
  const db = getSupabaseServer();
  const [{ data: cats, error: catsErr }, { data: subs, error: subsErr }] = await Promise.all([
    db.from("categories").select("*").eq("active", true).order("display_order", { ascending: true }),
    db.from("subcategories").select("*").eq("active", true).order("display_order", { ascending: true }),
  ]);

  if (catsErr) throw new Error(catsErr.message);
  if (subsErr) throw new Error(subsErr.message);

  return groupSubcategories((cats ?? []).map(toCategoryRow), subs ?? []);
}
