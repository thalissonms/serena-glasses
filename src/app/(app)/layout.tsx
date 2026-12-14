/**
 * Layout da área pública da loja (navbar sticky, rodapé, WhatsApp e overlays dinâmicos).
 */
import type { ReactNode } from "react";
import { Footer } from "@shared/components/layout";
import { TopBanner } from "@shared/components/layout/TopBanner";
import { StorefrontOverlays } from "@shared/components/StorefrontOverlays";
import { WhatsAppFloat } from "@shared/components/WhatsAppFloat";
import { Nav } from "@shared/navigation/components/Nav";
import NavBottom from "@shared/navigation/components/mobile/NavBottom";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="sticky top-0 z-50 hidden w-full md:block">
        <TopBanner />
        <Nav />
      </div>
      {children}
      <Footer />
      <StorefrontOverlays />
      <WhatsAppFloat />
      <NavBottom />
    </>
  );
}
