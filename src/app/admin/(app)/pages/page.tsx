/**
 * Page: /admin/pages — listagem protegida de páginas editáveis no CMS da loja.
 */
import type { Metadata } from "next";
import { PagesIndexClient } from "@features/admin/components/pages/PagesIndexClient";
import { requireAdmin } from "@shared/lib/auth/admin";

export const metadata: Metadata = {
  title: "Páginas | Admin Serena",
};

export default async function PagesIndex() {
  await requireAdmin("/admin/login");
  return <PagesIndexClient />;
}
