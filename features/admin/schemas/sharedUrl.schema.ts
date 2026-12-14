/**
 * Schema: sharedUrl — re-exporta validadores de URL seguros definidos em shared.
 *
 * Mantém compatibilidade de imports existentes em features/admin/schemas/*.
 *
 * Usado em: bannerFormClient.schema, siteBanner.schema, homeStory.schema, storyFormClient.schema, siteHighlight.schema.
 */
export { httpUrlSchema, safeHrefSchema } from "@shared/schemas/primitives.schema";
