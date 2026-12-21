/**
 * Schema: homeSection — validadores Zod v4 para seções dinâmicas e itens manuais da home.
 *
 * Reutiliza HOME_SECTION_TYPES e dbIdSchema garantindo consistência com o formulário admin.
 *
 * Usado em: useHomeSectionForm, api/admin/home-sections/*.
 */
import { z } from "zod";
import { HOME_SECTION_TYPES } from "@features/home/types/homeSection.types";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

export const HomeSectionType = z.enum(HOME_SECTION_TYPES);

const optionalNullableId = z
  .union([dbIdSchema, z.literal("")])
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();

const homeSectionShape = z.object({
  title_pt: z.string().trim().min(1, "O título é obrigatório").max(120, "Máximo 120 caracteres"),
  type: HomeSectionType,
  subcategory_id: optionalNullableId,
  category_id: optionalNullableId,
  is_special_component: z.boolean(),
  active: z.boolean(),
  display_order: z.number().int().nonnegative(),
  product_ids: z.array(dbIdSchema).optional(),
});

export const homeSectionCreateSchema = homeSectionShape.superRefine((d, ctx) => {
  if (d.type === "category" && !d.category_id) {
    ctx.addIssue({
      code: "custom",
      path: ["category_id"],
      message: "Selecione uma categoria para esta seção",
    });
  }
  if (d.type === "subcategory" && !d.subcategory_id) {
    ctx.addIssue({
      code: "custom",
      path: ["subcategory_id"],
      message: "Selecione uma subcategoria para esta seção",
    });
  }
  if ((d.type === "category" || d.type === "subcategory") && d.is_special_component) {
    ctx.addIssue({
      code: "custom",
      path: ["is_special_component"],
      message: "Componente especial não se aplica a seções por categoria",
    });
  }
});

export const homeSectionUpdateSchema = homeSectionShape.partial();

export const homeSectionReorderSchema = z.array(
  z.object({
    id: dbIdSchema,
    display_order: z.number().int().nonnegative(),
  }),
);

export const homeSectionProductCreateSchema = z.object({
  product_id: dbIdSchema,
  position: z.number().int().nonnegative().default(0),
});

export const homeSectionProductsUpdateSchema = z.array(homeSectionProductCreateSchema);
