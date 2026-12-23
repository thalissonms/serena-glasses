/**
 * Page: /admin/settings — configurações comerciais e operação da loja.
 *
 * Exige autenticação admin, carrega os registros de `site_settings` via serviço server-only
 * e renderiza SettingsClient com frete grátis, parcelamento em massa e modo manutenção.
 *
 * Usado em: Sidebar → Sistema → Configurações.
 */
import SettingsClient from "@features/admin/components/settings/SettingsClient";
import { getAllSettings } from "@features/admin/services/siteSettings.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  await requireAdmin("/admin/login");
  const settings = await getAllSettings();
  return <SettingsClient settings={settings} />;
}
