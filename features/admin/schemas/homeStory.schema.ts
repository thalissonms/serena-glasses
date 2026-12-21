/**
 * Schema: homeStory — validadores Zod v4 de stories da home (`home_stories`).
 *
 * Unifica datas ISO, URLs HTTP/seguras, IDs GUID e intervalo válido starts_at < ends_at.
 *
 * Usado em: api/admin/home-stories/route.ts, api/admin/home-stories/[id]/route.ts, api/admin/home-stories/reorder/route.ts.
 */
import { z } from "zod";
import {
  dbIdSchema,
  httpUrlSchema,
  optionalIsoDatetimeSchema,
  safeHrefSchema,
} from "@shared/schemas/primitives.schema";

const optionalHref = z.preprocess(
  (v) => (v === "" ? null : v),
  safeHrefSchema.nullable().optional(),
);

const optionalNullableDatetime = z.preprocess(
  (v) => (v === "" ? null : v),
  optionalIsoDatetimeSchema.nullable().optional(),
);

function hasValidStorySchedule(d: { starts_at?: string | null; ends_at?: string | null }): boolean {
  if (!d.starts_at || !d.ends_at) return true;
  return new Date(d.ends_at).getTime() > new Date(d.starts_at).getTime();
}

const baseFields = {
  display_order: z.number().int().nonnegative().default(0),
  active: z.boolean().default(true),
  starts_at: optionalIsoDatetimeSchema,
  ends_at: optionalIsoDatetimeSchema,
};

const productStorySchema = z
  .object({
    ...baseFields,
    kind: z.literal("product"),
    product_code: z.string().trim().min(1).max(40),
  })
  .refine(hasValidStorySchedule, {
    message: "Data de término deve ser posterior ao início",
    path: ["ends_at"],
  });

const manualStorySchema = z
  .object({
    ...baseFields,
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
    avatar_label: z.string().trim().max(4).default("NEW"),
  })
  .refine(hasValidStorySchedule, {
    message: "Data de término deve ser posterior ao início",
    path: ["ends_at"],
  });

export const homeStoryCreateSchema = z.discriminatedUnion("kind", [
  productStorySchema,
  manualStorySchema,
]);

export const homeStoryPatchSchema = z
  .object({
    active: z.boolean().optional(),
    display_order: z.number().int().nonnegative().optional(),
    starts_at: optionalNullableDatetime,
    ends_at: optionalNullableDatetime,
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
    media_url: httpUrlSchema.optional(),
  })
  .refine(hasValidStorySchedule, {
    message: "Data de término deve ser posterior ao início",
    path: ["ends_at"],
  });

export const homeStoryReorderSchema = z.object({
  ids: z.array(dbIdSchema).min(1),
});

export type HomeStoryCreateInput = z.infer<typeof homeStoryCreateSchema>;
export type HomeStoryPatchInput = z.infer<typeof homeStoryPatchSchema>;
