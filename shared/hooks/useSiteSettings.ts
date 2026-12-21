/**
 * Hook: useSiteSettings — busca e valida uma chave de `site_settings` via React Query.
 *
 * Trata HTTP 404 como null sem retry e valida a resposta JSON contra `SETTING_SCHEMAS[key]`.
 *
 * Usado em: useCheckoutPricing, CapturePopupTrigger, WhatsAppFloat, CheckoutSummary.
 */
"use client";

import { useQuery } from "@tanstack/react-query";
import {
  SETTING_SCHEMAS,
  type SettingKey,
  type SettingValue,
} from "@shared/schemas/siteSettings.schema";

export function useSiteSetting<K extends SettingKey>(key: K) {
  return useQuery<SettingValue<K> | null>({
    queryKey: ["site-settings", key],
    queryFn: async () => {
      const res = await fetch(`/api/site-settings/${key}`);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch setting");
      const json = (await res.json()) as { value?: unknown };
      const parsed = SETTING_SCHEMAS[key].safeParse(json.value);
      return parsed.success ? (parsed.data as SettingValue<K>) : null;
    },
    staleTime: 5 * 60_000,
  });
}
