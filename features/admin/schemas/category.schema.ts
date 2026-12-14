/**
 * Schema: category — validadores Zod v4 para categorias, subcategorias e formulários admin.
 *
 * Separa categoryShape (sem .default()) para PATCH seguro e unifica schemas dos forms.
 *
 * Usado em: api/admin/categories/*, CategoryCreateForm, CategoryEditClient, SubcategoryCreateForm.
 */
import { z } from "zod";
import { ALLOWED_CATEGORY_ICONS } from "@features/admin/consts/categoryIcons.const";
import { CATEGORY_KINDS } from "@features/categories/types/category.types";
import { dbIdSchema, safeHrefSchema, shortSlugSchema } from "@shared/schemas/primitives.schema";

const optionalNullableLabel = z.preprocess(
  (v) => (v === "" ? null : v),
  z.string().trim().max(60, "Máximo 60 caracteres").nullable().optional(),
);

const optionalNullableHref = z.preprocess(
  (v) => (v === "" ? null : v),
  safeHrefSchema.max(200, "Máximo 200 caracteres").nullable().optional(),
);

const categoryShape = z.object({
  slug: shortSlugSchema,
  name_pt: z.string().trim().min(1, "Obrigatório").max(60, "Máximo 60 caracteres"),
  name_en: optionalNullableLabel,
  name_es: optionalNullableLabel,
  icon_name: z.enum(ALLOWED_CATEGORY_ICONS),
  kind: z.enum(CATEGORY_KINDS),
  href_override: optionalNullableHref,
});

export const categoryCreateSchema = categoryShape.extend({
  kind: z.enum(CATEGORY_KINDS).default("category"),
});

export const categoryPatchSchema = categoryShape.partial().extend({
  active: z.boolean().optional(),
  display_order: z.number().int().nonnegative().optional(),
});

export const categoryReorderSchema = z.object({
  ids: z.array(dbIdSchema).min(1),
});

const subcategoryShape = z.object({
  slug: shortSlugSchema,
  name_pt: z.string().trim().min(1, "Obrigatório").max(60, "Máximo 60 caracteres"),
  name_en: optionalNullableLabel,
  name_es: optionalNullableLabel,
});

export const subcategoryCreateSchema = subcategoryShape;

export const subcategoryPatchSchema = subcategoryShape.partial().extend({
  active: z.boolean().optional(),
  display_order: z.number().int().nonnegative().optional(),
});

export const subcategoryReorderSchema = z.object({
  ids: z.array(dbIdSchema).min(1),
});

export const categoryCreateFormSchema = z.object({
  slug: shortSlugSchema,
  name_pt: z.string().trim().min(1, "Obrigatório").max(60, "Máximo 60 caracteres"),
  icon_name: z.enum(ALLOWED_CATEGORY_ICONS),
  kind: z.enum(CATEGORY_KINDS),
  href_override: z.literal("").or(safeHrefSchema.max(200)).optional(),
});

export const categoryEditFormSchema = z.object({
  name_pt: z.string().trim().min(1, "Obrigatório").max(60, "Máximo 60 caracteres"),
  name_en: z.string().trim().max(60, "Máximo 60 caracteres").optional(),
  name_es: z.string().trim().max(60, "Máximo 60 caracteres").optional(),
  icon_name: z.enum(ALLOWED_CATEGORY_ICONS),
  kind: z.enum(CATEGORY_KINDS),
  href_override: z.literal("").or(safeHrefSchema.max(200)).optional(),
  active: z.boolean(),
});

export const subcategoryCreateFormSchema = z.object({
  slug: shortSlugSchema,
  name_pt: z.string().trim().min(1, "Obrigatório").max(60, "Máximo 60 caracteres"),
  name_en: z.string().trim().max(60, "Máximo 60 caracteres").optional(),
  name_es: z.string().trim().max(60, "Máximo 60 caracteres").optional(),
});

export type CategoryCreateInput = z.infer<typeof categoryCreateSchema>;
export type CategoryPatchInput = z.infer<typeof categoryPatchSchema>;
export type SubcategoryCreateInput = z.infer<typeof subcategoryCreateSchema>;
export type SubcategoryPatchInput = z.infer<typeof subcategoryPatchSchema>;
export type CategoryCreateFormData = z.infer<typeof categoryCreateFormSchema>;
export type CategoryEditFormData = z.infer<typeof categoryEditFormSchema>;
export type SubcategoryCreateFormData = z.infer<typeof subcategoryCreateFormSchema>;
