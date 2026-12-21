/**
 * Types: homeSection — contratos públicos e de banco das seções dinâmicas da home.
 *
 * Espelha apenas colunas reais de home_sections no Postgres (sem campos fictícios).
 *
 * Usado em: homeSectionsPublic.service, DynamicHomeSections, admin/homeSections.
 */
import type { Product } from "@features/products/types/product.types";

export const HOME_SECTION_TYPES = [
  "manual",
  "subcategory",
  "category",
  "is_new",
  "is_sale",
  "is_outlet",
  "featured",
] as const;

export type HomeSectionType = (typeof HOME_SECTION_TYPES)[number];

export function isHomeSectionType(value: unknown): value is HomeSectionType {
  return typeof value === "string" && (HOME_SECTION_TYPES as readonly string[]).includes(value);
}

export interface DbHomeSection {
  id: string;
  title_pt: string;
  type: HomeSectionType;
  is_special_component: boolean;
  category_id: string | null;
  subcategory_id: string | null;
  display_order: number;
  active: boolean;
}

export interface PublicHomeSection {
  id: string;
  title_pt: string;
  type: HomeSectionType;
  is_special_component: boolean;
  products: Product[];
}
