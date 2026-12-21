/**
 * Types: homeSection — contratos administrativos de home_sections e tipos inferidos de formulário.
 *
 * Reutiliza HomeSectionType canônico de @features/home/types/homeSection.types.
 *
 * Usado em: useHomeSectionForm, HomeSectionForm, homeSectionsAdmin.service.
 */
import type { z } from "zod";
import type {
  homeSectionCreateSchema,
  homeSectionUpdateSchema,
} from "@features/admin/schemas/homeSection.schema";
import type { HomeSectionType } from "@features/home/types/homeSection.types";

export type { HomeSectionType };

export interface HomeSection {
  id: string;
  title_pt: string;
  type: HomeSectionType;
  subcategory_id?: string | null;
  category_id?: string | null;
  display_order: number;
  is_special_component: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
  subcategories?: { name_pt: string } | null;
  categories?: { name_pt: string } | null;
  home_section_products?: { product_id: string; position: number }[] | null;
}

export type HomeSectionCreateInput = z.infer<typeof homeSectionCreateSchema>;
export type HomeSectionUpdateInput = z.infer<typeof homeSectionUpdateSchema>;
