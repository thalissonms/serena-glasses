/**
 * Types: category — contratos canônicos de categorias, subcategorias e referências resumidas.
 *
 * Alinhado às colunas das tabelas categories e subcategories do Supabase.
 *
 * Usado em: categoriesPublic.service, categoriesList.service, NavPages, product.types.
 */

export const CATEGORY_KINDS = ["category", "flag"] as const;

export type CategoryKind = (typeof CATEGORY_KINDS)[number];

export function isCategoryKind(value: unknown): value is CategoryKind {
  return typeof value === "string" && (CATEGORY_KINDS as readonly string[]).includes(value);
}

export interface CategoryRef {
  id: string;
  slug: string;
  name_pt: string;
  name_en: string | null;
  name_es: string | null;
}

export interface SubcategoryRef extends CategoryRef {
  display_order: number;
}

export interface CategoryRow extends CategoryRef {
  icon_name: string;
  kind: CategoryKind;
  href_override: string | null;
  display_order: number;
  active: boolean;
  created_at: string | null;
  updated_at: string | null;
}

export interface SubcategoryRow extends SubcategoryRef {
  category_id: string;
  active: boolean;
  created_at: string | null;
  updated_at: string | null;
}

export interface CategoryWithSubs extends CategoryRow {
  subcategories: SubcategoryRow[];
}
