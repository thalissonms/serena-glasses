"use client";
/**
 * Component: AdminV2Shell — wrapper de layout autenticado para `/admin`.
 *
 * Renderiza sidebar (240px), topbar (60px) e área de conteúdo scrollável sem aninhar `<main>`.
 * Detecta `/admin/login` via pathname para renderizar sem o chrome administrativo.
 *
 * Usado em: src/app/admin/(app)/layout.tsx.
 */
import { type ReactNode, useCallback, useState } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

interface Props {
  children: ReactNode;
}

export default function AdminV2Shell({ children }: Props) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const handleCloseMenu = useCallback(() => setMobileMenuOpen(false), []);
  const handleOpenMenu = useCallback(() => setMobileMenuOpen(true), []);

  if (pathname === "/admin/login") {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        {children}
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#050505]">
      <Sidebar isOpen={mobileMenuOpen} onClose={handleCloseMenu} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Topbar onMenuClick={handleOpenMenu} />
        <div
          role="region"
          aria-label="Conteúdo do painel"
          className="flex-1 overflow-y-auto p-4 md:p-6 scrollbar-admin"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
