/**
 * Page: /admin/integrations/mercadopago — diagnóstico read-only do Mercado Pago.
 *
 * Exige autenticação admin, carrega flags booleanas de env vars, regras e últimos pedidos
 * server-side via integrations.service e delega ao MercadoPagoIntegrationClient.
 *
 * Usado em: Sidebar → Integrações → Mercado Pago.
 */
import { MercadoPagoIntegrationClient } from "@features/admin/components/integrations/MercadoPagoIntegrationClient";
import { getMercadoPagoIntegrationInfo } from "@features/admin/services/integrations.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminMercadoPagoIntegrationPage() {
  await requireAdmin("/admin/login");
  const info = await getMercadoPagoIntegrationInfo();
  return <MercadoPagoIntegrationClient info={info} />;
}
