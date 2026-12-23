/**
 * Page: /admin/integrations/melhor-envio — painel operacional da integração Melhor Envio.
 *
 * Exige autenticação admin, coleta metadados não-sensíveis server-side via integrations.service
 * e delega a interface para MelhorEnvioIntegrationClient.
 *
 * Usado em: Sidebar → Integrações → Melhor Envio.
 */
import { MelhorEnvioIntegrationClient } from "@features/admin/components/integrations/MelhorEnvioIntegrationClient";
import { getMelhorEnvioIntegrationInfo } from "@features/admin/services/integrations.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminMelhorEnvioIntegrationPage() {
  await requireAdmin("/admin/login");
  const info = await getMelhorEnvioIntegrationInfo();
  return <MelhorEnvioIntegrationClient info={info} />;
}
