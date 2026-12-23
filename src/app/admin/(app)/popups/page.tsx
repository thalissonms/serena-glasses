/**
 * Page: /admin/popups — gestão dedicada do pop-up de captura de leads e cupom.
 *
 * Exige autenticação admin, carrega `site_settings.popup_capture` via serviço server-only
 * e delega a interface para PopupsClient.
 *
 * Usado em: Sidebar → Marketing & Loja → Pop-up de Captura.
 */
import { PopupsClient } from "@features/admin/components/popups/PopupsClient";
import { getSetting } from "@features/admin/services/siteSettings.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export const dynamic = "force-dynamic";

export default async function AdminPopupsPage() {
  await requireAdmin("/admin/login");
  const popupCapture = await getSetting("popup_capture");
  return <PopupsClient raw={popupCapture} />;
}
