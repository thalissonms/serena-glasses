/**
 * Schema: siteSettingsForm — validadores Zod v4 dos formulários das seções em /admin/settings.
 *
 * Extraídos dos componentes UI para compartilhamento e validação consistente com siteSettings.schema.
 *
 * Usado em: FreeShippingSection, InstallmentsSection, MaintenanceSection, PixelsSection, PopupCaptureSection, WhatsappSection.
 */
import { z } from "zod";

export const freeShippingFormSchema = z.object({
  enabled: z.boolean(),
  threshold_brl: z.number().nonnegative("Deve ser maior ou igual a 0"),
  label_pt: z.string().trim().max(80, "Máximo 80 caracteres"),
  label_en: z.string().trim().max(80).optional(),
  label_es: z.string().trim().max(80).optional(),
});

export type FreeShippingFormValues = z.infer<typeof freeShippingFormSchema>;

export const installmentsFormSchema = z.object({
  enabled: z.boolean(),
  threshold_brl: z.number().nonnegative(),
  installments: z.number().int().min(1).max(12),
});

export type InstallmentsFormValues = z.infer<typeof installmentsFormSchema>;

export const maintenanceFormSchema = z.object({
  enabled: z.boolean(),
  message_pt: z.string().trim().max(200),
  message_en: z.string().trim().max(200).optional(),
  message_es: z.string().trim().max(200).optional(),
  expected_return: z.string().optional(),
});

export type MaintenanceFormValues = z.infer<typeof maintenanceFormSchema>;

export const pixelsFormSchema = z.object({
  meta_pixel_id: z.string().trim().optional(),
  ga4_id: z.string().trim().optional(),
  tiktok_pixel_id: z.string().trim().optional(),
});

export type PixelsFormValues = z.infer<typeof pixelsFormSchema>;

export const popupCaptureFormSchema = z.object({
  enabled: z.boolean(),
  title_pt: z.string().trim().max(60),
  description_pt: z.string().trim().max(200),
  primary_label_pt: z.string().trim().max(30),
  secondary_label_pt: z.string().trim().max(30).optional(),
  trigger: z.enum(["exit_intent", "delay", "scroll", "manual"]),
  delay_ms: z.number().int().nonnegative(),
  coupon_code: z.string().trim().max(40).optional(),
  show_once_per_days: z.number().int().min(1),
});

export type PopupCaptureFormValues = z.infer<typeof popupCaptureFormSchema>;

export const whatsappFormSchema = z.object({
  enabled: z.boolean(),
  phone: z.string().trim().regex(/^\d{10,15}$/, "Somente dígitos, 10-15 caracteres"),
  message_pt: z.string().trim().max(200),
  position: z.enum(["bottom-right", "bottom-left"]),
});

export type WhatsappFormValues = z.infer<typeof whatsappFormSchema>;
