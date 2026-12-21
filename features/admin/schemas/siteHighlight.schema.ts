/**
 * Schema Zod para atualização do destaque promocional da home (`site_highlight`).
 */
import { z } from "zod";
import { safeHrefSchema } from "@features/admin/schemas/sharedUrl.schema";

const optionalSafeHref = z.literal("").or(safeHrefSchema);

export const siteHighlightPutSchema = z
  .object({
    image_url_light: optionalSafeHref.default(""),
    image_url_dark: optionalSafeHref.default(""),
    position: z.number().int().nonnegative().max(100).default(0),
  })
  .refine((d) => Boolean(d.image_url_light || d.image_url_dark), {
    message: "Ao menos uma imagem deve ser enviada",
  });

export type SiteHighlightPutInput = z.infer<typeof siteHighlightPutSchema>;
