/**
 * Schema: bannerFormClient — validação de formulário RHF para banners do topo no painel admin.
 *
 * Reutiliza primitivos hexColorSchema e safeHrefSchema compartilhados.
 *
 * Usado em: features/admin/components/banners/BannerFormClient.tsx.
 */
import { z } from "zod";
import { hexColorSchema, safeHrefSchema } from "@shared/schemas/primitives.schema";

export const bannerFormSchema = z
  .object({
    message_pt: z.string().trim().min(1, "Obrigatório").max(200, "Máximo 200 caracteres"),
    message_en: z.string().trim().max(200).optional(),
    message_es: z.string().trim().max(200).optional(),
    link_url: z.literal("").or(safeHrefSchema).optional(),
    bg_color: hexColorSchema,
    text_color: hexColorSchema,
    starts_at: z.string().optional(),
    ends_at: z.string().optional(),
    active: z.boolean(),
    dismissible: z.boolean(),
    display_order: z.number().int().nonnegative(),
  })
  .refine(
    (d) => !d.starts_at || !d.ends_at || new Date(d.ends_at).getTime() > new Date(d.starts_at).getTime(),
    {
      message: "Data final deve ser posterior à data inicial",
      path: ["ends_at"],
    },
  );

export type BannerFormData = z.infer<typeof bannerFormSchema>;

export {
  ADMIN_DARK_ERROR_CLS as bannerErrorCls,
  ADMIN_DARK_INPUT_CLS as bannerInputCls,
  ADMIN_DARK_LABEL_CLS as bannerLabelCls,
  ADMIN_DARK_PANEL_CLS as bannerPanelCls,
  ADMIN_DARK_PANEL_TITLE_CLS as bannerPanelTitleCls,
} from "@features/admin/consts/adminFormStyles.const";
