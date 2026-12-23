/**
 * Page: /admin/integrations/email — diagnóstico Resend, envio de teste e previews HTML.
 *
 * Exige autenticação admin, renderiza server-side os 7 templates transacionais reais
 * via integrations.service e delega a UI para EmailIntegrationClient.
 *
 * Usado em: Sidebar → Integrações → E-mail (Resend).
 */
import { EmailIntegrationClient } from "@features/admin/components/integrations/EmailIntegrationClient";
import { getEmailIntegrationInfo } from "@features/admin/services/integrations.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminEmailIntegrationPage() {
  await requireAdmin("/admin/login");
  const info = await getEmailIntegrationInfo();
  return <EmailIntegrationClient info={info} />;
}
