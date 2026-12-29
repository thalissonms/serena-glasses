/**
 * Page: /admin/integrations/pixels — configuração unificada de Meta, GA4 e TikTok Pixel.
 *
 * Exige autenticação admin, carrega `site_settings.pixels` via serviço server-only
 * e delega a interface para PixelsIntegrationClient.
 *
 * Usado em: Sidebar → Integrações → Pixels & Analytics.
 */
import { PixelsIntegrationClient } from "@features/admin/components/integrations/PixelsIntegrationClient";
import { getSetting } from "@features/admin/services/siteSettings.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminPixelsIntegrationPage() {
  await requireAdmin("/admin/login");
  const pixels = await getSetting("pixels");
  return <PixelsIntegrationClient raw={pixels} />;
}
