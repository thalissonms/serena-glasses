"use client";
/**
 * Hook: useHomeSectionForm — inicializa React Hook Form para criar/editar home_sections.
 *
 * Configura resolver Zod e ordena product_ids manuais a partir dos dados iniciais.
 *
 * Usado em: HomeSectionForm.
 */
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { homeSectionCreateSchema } from "@features/admin/schemas/homeSection.schema";
import type { HomeSection, HomeSectionCreateInput } from "@features/admin/types/homeSection/homeSection.types";

export function useHomeSectionForm(
  defaultValues?: Partial<HomeSection>,
): UseFormReturn<HomeSectionCreateInput> {
  return useForm<HomeSectionCreateInput>({
    resolver: zodResolver(homeSectionCreateSchema),
    defaultValues: {
      title_pt: "",
      type: "subcategory",
      subcategory_id: null,
      category_id: null,
      is_special_component: false,
      active: true,
      display_order: 0,
      product_ids: defaultValues?.home_section_products
        ? [...defaultValues.home_section_products]
            .sort((a, b) => a.position - b.position)
            .map((p) => p.product_id)
        : [],
      ...defaultValues,
    },
  });
}
