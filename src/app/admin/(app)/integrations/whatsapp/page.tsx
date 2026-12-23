/**
 * Page: /admin/integrations/whatsapp — configuração do botão WhatsApp e preview `wa.me`.
 *
 * Exige autenticação admin, carrega `site_settings.whatsapp` via serviço server-only
 * e delega a interface para WhatsappIntegrationClient.
 *
 * Usado em: Sidebar → Integrações → WhatsApp.
 */
import { WhatsappIntegrationClient } from "@features/admin/components/integrations/WhatsappIntegrationClient";
import { getSetting } from "@features/admin/services/siteSettings.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminWhatsappIntegrationPage() {
  await requireAdmin("/admin/login");
  const whatsapp = await getSetting("whatsapp");
  return <WhatsappIntegrationClient raw={whatsapp} />;
}
