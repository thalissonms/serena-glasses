/**
 * Service: siteSettings — leitura validada das configurações globais em `site_settings`.
 *
 * Server-only. Valida os valores JSONB com `SETTING_SCHEMAS` para aplicar defaults e garantir integridade.
 *
 * Usado em: src/app/layout.tsx, src/app/(app)/manutencao/page.tsx, admin/settings, checkout e APIs.
 */
import {
  isSettingKey,
  SETTING_SCHEMAS,
  type SettingKey,
  type SettingsMap,
  type SettingValue,
} from "@shared/schemas/siteSettings.schema";
import { getSupabaseServer } from "@shared/lib/supabase/server";

export async function getSetting<K extends SettingKey>(key: K): Promise<SettingValue<K> | null> {
  const { data, error } = await getSupabaseServer()
    .from("site_settings")
    .select("value")
    .eq("key", key)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data?.value) return null;

  const parsed = SETTING_SCHEMAS[key].safeParse(data.value);
  return parsed.success ? (parsed.data as SettingValue<K>) : null;
}

export async function getAllSettings(): Promise<SettingsMap> {
  const { data, error } = await getSupabaseServer()
    .from("site_settings")
    .select("key, value")
    .order("key", { ascending: true });

  if (error) throw new Error(error.message);

  const result: SettingsMap = {};
  for (const row of data ?? []) {
    if (!isSettingKey(row.key)) continue;
    const parsed = SETTING_SCHEMAS[row.key].safeParse(row.value);
    if (parsed.success) {
      (result as Record<SettingKey, unknown>)[row.key] = parsed.data;
    }
  }
  return result;
}
