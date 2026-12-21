/**
 * Page: /admin/showcase — QA visual do design system Y2K Chrome do painel admin.
 */
import { ShowcaseClient } from "@features/admin/components/showcase/ShowcaseClient";
import { requireAdmin } from "@shared/lib/auth/admin";

export default async function AdminV2ShowcasePage() {
  await requireAdmin("/admin/login");
  return <ShowcaseClient />;
}
