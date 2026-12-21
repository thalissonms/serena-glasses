/**
 * Page: /admin/categories/[id] — edição de categoria e gerenciamento de subcategorias.
 */
import { notFound } from "next/navigation";
import CategoryEditClient from "@features/admin/components/categories/CategoryEditClient";
import { getCategoryById } from "@features/admin/services/categoriesList.service";
import { requireAdmin } from "@shared/lib/auth/admin";

export default async function AdminV2CategoryEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin("/admin/login");
  const { id } = await params;
  const category = await getCategoryById(id);
  if (!category) notFound();

  return <CategoryEditClient category={category} />;
}
