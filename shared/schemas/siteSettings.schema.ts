/**
 * Schema: siteSettings — validação Zod e tipos inferidos das configurações globais (`site_settings`).
 *
 * Centraliza schemas de frete grátis, manutenção, pixels, WhatsApp, pop-up e parcelamento.
 *
 * Usado em: useSiteSettings, siteSettings.service, APIs /api/site-settings e /api/admin/site-settings.
 */
import { z } from "zod";
import { isoDatetimeSchema } from "@shared/schemas/primitives.schema";

export const freeShippingSchema = z.object({
  enabled: z.boolean(),
  threshold_cents: z.number().int().nonnegative(),
  label_pt: z.string().trim().max(80),
  label_en: z.string().trim().max(80).optional(),
  label_es: z.string().trim().max(80).optional(),
});

export const maintenanceSchema = z.object({
  enabled: z.boolean(),
  message_pt: z.string().trim().max(200),
  message_en: z.string().trim().max(200).optional(),
  message_es: z.string().trim().max(200).optional(),
  expected_return: isoDatetimeSchema.nullable(),
});

export const pixelsSchema = z.object({
  meta_pixel_id: z.string().trim().max(30).regex(/^\d+$/).nullable(),
  ga4_id: z.string().trim().max(30).regex(/^G-[A-Z0-9]+$/).nullable(),
  tiktok_pixel_id: z.string().trim().regex(/^[A-Za-z0-9_-]{4,40}$/).nullable(),
});

export const whatsappSchema = z.object({
  enabled: z.boolean(),
  phone: z.string().trim().regex(/^\d{10,15}$/, "Somente dígitos, 10-15 caracteres"),
  message_pt: z.string().trim().max(200),
  position: z.enum(["bottom-right", "bottom-left"]).default("bottom-right"),
});

export const popupCaptureSchema = z.object({
  enabled: z.boolean(),
  title_pt: z.string().trim().max(60),
  description_pt: z.string().trim().max(200),
  primary_label_pt: z.string().trim().max(30),
  secondary_label_pt: z.string().trim().max(30).optional(),
  trigger: z.enum(["exit_intent", "delay", "scroll", "manual"]),
  delay_ms: z.number().int().nonnegative().max(300_000).default(5000),
  coupon_code: z.string().trim().max(40).nullable(),
  show_once_per_days: z.number().int().min(1).max(365).default(7),
});

export const installmentsBulkSchema = z.object({
  enabled: z.boolean(),
  threshold_cents: z.number().int().nonnegative(),
  installments: z.number().int().min(1).max(12),
});

export const SETTING_SCHEMAS = {
  free_shipping: freeShippingSchema,
  maintenance: maintenanceSchema,
  pixels: pixelsSchema,
  whatsapp: whatsappSchema,
  popup_capture: popupCaptureSchema,
  installments_bulk: installmentsBulkSchema,
} as const;

export type SettingKey = keyof typeof SETTING_SCHEMAS;
export type SettingValue<K extends SettingKey> = z.infer<(typeof SETTING_SCHEMAS)[K]>;
export type SettingsMap = Partial<{ [K in SettingKey]: SettingValue<K> }>;

export function isSettingKey(key: string): key is SettingKey {
  return Object.hasOwn(SETTING_SCHEMAS, key);
}
