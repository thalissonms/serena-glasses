/**
 * Schema: storyFormClient — schemas Zod v4 e estilos para formulários de stories da home.
 *
 * Reutiliza httpUrlSchema/safeHrefSchema e estilos DARK de adminFormStyles.const.
 *
 * Usado em: StoryKindForms, StoryEditForm, StoryFormFields.
 */
import { z } from "zod";
import { httpUrlSchema, safeHrefSchema } from "@shared/schemas/primitives.schema";

export {
  ADMIN_DARK_ERROR_CLS as storyErrorCls,
  ADMIN_DARK_INPUT_CLS as storyInputCls,
  ADMIN_DARK_LABEL_CLS as storyLabelCls,
  ADMIN_DARK_PANEL_CLS as storyPanelCls,
  ADMIN_DARK_PANEL_TITLE_CLS as storyPanelTitleCls,
} from "@features/admin/consts/adminFormStyles.const";

const optionalHref = z.literal("").or(safeHrefSchema).optional();

function hasValidDateRange(d: { starts_at?: string; ends_at?: string }): boolean {
  if (!d.starts_at || !d.ends_at) return true;
  return new Date(d.ends_at).getTime() > new Date(d.starts_at).getTime();
}

const commonFields = {
  display_order: z.number().int().nonnegative(),
  active: z.boolean(),
  starts_at: z.string().optional(),
  ends_at: z.string().optional(),
};

export const storyCreateProductSchema = z
  .object({
    ...commonFields,
    kind: z.literal("product"),
    product_code: z.string().trim().min(1, "Código obrigatório").max(40),
  })
  .refine(hasValidDateRange, {
    message: "Data final deve ser posterior ao início",
    path: ["ends_at"],
  });

export const storyCreateManualSchema = z
  .object({
    ...commonFields,
    kind: z.literal("manual"),
    media_type: z.enum(["image", "video"]),
    media_url: httpUrlSchema,
    cta_url: optionalHref,
    cta_label_pt: z.string().trim().max(40).optional(),
    cta_label_en: z.string().trim().max(40).optional(),
    cta_label_es: z.string().trim().max(40).optional(),
    title_pt: z.string().trim().max(80).optional(),
    title_en: z.string().trim().max(80).optional(),
    title_es: z.string().trim().max(80).optional(),
    subtitle_pt: z.string().trim().max(120).optional(),
    subtitle_en: z.string().trim().max(120).optional(),
    subtitle_es: z.string().trim().max(120).optional(),
    avatar_label: z.string().trim().max(4).optional(),
  })
  .refine(hasValidDateRange, {
    message: "Data final deve ser posterior ao início",
    path: ["ends_at"],
  });

export const storyEditSchema = z
  .object({
    ...commonFields,
    media_url: z.literal("").or(httpUrlSchema).optional(),
    cta_url: optionalHref,
    cta_label_pt: z.string().trim().max(40).optional(),
    cta_label_en: z.string().trim().max(40).optional(),
    cta_label_es: z.string().trim().max(40).optional(),
    title_pt: z.string().trim().max(80).optional(),
    title_en: z.string().trim().max(80).optional(),
    title_es: z.string().trim().max(80).optional(),
    subtitle_pt: z.string().trim().max(120).optional(),
    subtitle_en: z.string().trim().max(120).optional(),
    subtitle_es: z.string().trim().max(120).optional(),
    avatar_label: z.string().trim().max(4).optional(),
  })
  .refine(hasValidDateRange, {
    message: "Data final deve ser posterior ao início",
    path: ["ends_at"],
  });

export type CreateProductStoryData = z.infer<typeof storyCreateProductSchema>;
export type CreateManualStoryData = z.infer<typeof storyCreateManualSchema>;
export type EditStoryData = z.infer<typeof storyEditSchema>;

export type StoryCommonFieldName = "display_order" | "active" | "starts_at" | "ends_at";
export type StoryTextFieldName =
  | "avatar_label"
  | "title_pt"
  | "title_en"
  | "title_es"
  | "subtitle_pt"
  | "subtitle_en"
  | "subtitle_es"
  | "cta_url"
  | "cta_label_pt"
  | "cta_label_en"
  | "cta_label_es";
