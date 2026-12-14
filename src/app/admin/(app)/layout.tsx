/**
 * Layout autenticado da área `/admin/(app)` — envolve páginas no shell lateral/topbar.
 */
import { type ReactNode } from "react";
import AdminV2Shell from "@features/admin/components/layout/AdminV2Shell";

export default function AdminV2AppLayout({ children }: { children: ReactNode }) {
  return <AdminV2Shell>{children}</AdminV2Shell>;
}
