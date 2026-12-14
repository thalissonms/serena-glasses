/**
 * Schema: siteBanner — validadores Zod v4 para banners do topo sem injeção de defaults em PATCH.
 *
 * Separa base shape (sem .default()), criação (com defaults) e patch (.partial()).
 *
 * Usado em: api/admin/site-banners/*, bannerFormClient.schema.
 */
import { z } from "zod";
import {
  hexColorSchema,
  optionalIsoDatetimeSchema,
  safeHrefSchema,
} from "@shared/schemas/primitives.schema";

const optionalNullableText = (max: number) =>
  z.preprocess(
    (v) => (v === "" ? null : v),
    z.string().trim().max(max, `Máximo ${max} caracteres`).nullable().optional(),
  );

const optionalNullableHref = z.preprocess(
  (v) => (v === "" ? null : v),
  safeHrefSchema.nullable().optional(),
);

const optionalNullableDatetime = z.preprocess(
  (v) => (v === "" ? null : v),
  optionalIsoDatetimeSchema.nullable().optional(),
);

function hasValidDateRange(d: { starts_at?: string | null; ends_at?: string | null }): boolean {
  if (!d.starts_at || !d.ends_at) return true;
  return new Date(d.ends_at).getTime() > new Date(d.starts_at).getTime();
}

const siteBannerShape = z.object({
  message_pt: z.string().trim().min(1, "Obrigatório").max(200, "Máximo 200 caracteres"),
  message_en: optionalNullableText(200),
  message_es: optionalNullableText(200),
  link_url: optionalNullableHref,
  bg_color: hexColorSchema,
  text_color: hexColorSchema,
  starts_at: optionalNullableDatetime,
  ends_at: optionalNullableDatetime,
  active: z.boolean(),
  dismissible: z.boolean(),
  display_order: z.number().int().nonnegative(),
});

export const siteBannerCreateSchema = siteBannerShape
  .extend({
    bg_color: hexColorSchema.default("#FF00B6"),
    text_color: hexColorSchema.default("#FFFFFF"),
    active: z.boolean().default(true),
    dismissible: z.boolean().default(true),
    display_order: z.number().int().nonnegative().default(0),
  })
  .refine(hasValidDateRange, {
    message: "Data final deve ser posterior à data inicial",
    path: ["ends_at"],
  });

export const siteBannerPatchSchema = siteBannerShape
  .partial()
  .refine(hasValidDateRange, {
    message: "Data final deve ser posterior à data inicial",
    path: ["ends_at"],
  });

export type SiteBannerCreateInput = z.infer<typeof siteBannerCreateSchema>;
export type SiteBannerPatchInput = z.infer<typeof siteBannerPatchSchema>;
