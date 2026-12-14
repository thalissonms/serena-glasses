/**
 * Layout raiz da área `/admin` — provê o Toaster global sem aninhar `<main>`.
 */
import { type ReactNode } from "react";
import { AdminV2Toaster } from "@features/admin/components/primitives/Toast";

export default function AdminV2Layout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <AdminV2Toaster />
    </>
  );
}
