/**
 * Schema: siteSettings — re-exporta os schemas globais de `site_settings` definidos em shared.
 *
 * Mantém compatibilidade de imports dentro de `features/admin`.
 *
 * Usado em: siteSettings.service, siteSettingsForm.schema, siteSettings.schema.test.
 */
export {
  freeShippingSchema,
  installmentsBulkSchema,
  isSettingKey,
  maintenanceSchema,
  pixelsSchema,
  popupCaptureSchema,
  SETTING_SCHEMAS,
  whatsappSchema,
  type SettingKey,
  type SettingsMap,
  type SettingValue,
} from "@shared/schemas/siteSettings.schema";
