/**
 * Component: SettingsClient — painel central de configurações globais do site.
 */
"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CreditCard,
  MessageCircle,
  MousePointerClick,
  Settings,
  Truck,
  Zap,
} from "lucide-react";
import { FreeShippingSection } from "@features/admin/components/settings/FreeShippingSection";
import { InstallmentsSection } from "@features/admin/components/settings/InstallmentsSection";
import { MaintenanceSection } from "@features/admin/components/settings/MaintenanceSection";
import { MelhorEnvioSection } from "@features/admin/components/settings/MelhorEnvioSection";
import { PixelsSection } from "@features/admin/components/settings/PixelsSection";
import { PopupCaptureSection } from "@features/admin/components/settings/PopupCaptureSection";
import { AccordionPanel } from "@features/admin/components/settings/SettingsShared";
import { WhatsappSection } from "@features/admin/components/settings/WhatsappSection";
import type { SettingsMap } from "@shared/schemas/siteSettings.schema";

const PANELS = [
  { id: "free_shipping", title: "Frete Grátis", icon: Truck },
  { id: "maintenance", title: "Manutenção", icon: AlertTriangle },
  { id: "pixels", title: "Pixels & Analytics", icon: Zap },
  { id: "whatsapp", title: "WhatsApp", icon: MessageCircle },
  { id: "popup_capture", title: "Pop-up Capture", icon: MousePointerClick },
  { id: "installments_bulk", title: "Parcelamento em Massa", icon: CreditCard },
] as const;

type PanelId = (typeof PANELS)[number]["id"];

function renderPanel(id: PanelId, settings: SettingsMap) {
  switch (id) {
    case "free_shipping":
      return <FreeShippingSection raw={settings.free_shipping} />;
    case "maintenance":
      return <MaintenanceSection raw={settings.maintenance} />;
    case "pixels":
      return <PixelsSection raw={settings.pixels} />;
    case "whatsapp":
      return <WhatsappSection raw={settings.whatsapp} />;
    case "popup_capture":
      return <PopupCaptureSection raw={settings.popup_capture} />;
    case "installments_bulk":
      return <InstallmentsSection raw={settings.installments_bulk} />;
  }
}

export default function SettingsClient({ settings }: { settings: SettingsMap }) {
  const [openPanel, setOpenPanel] = useState<PanelId | null>("free_shipping");

  function toggle(id: PanelId) {
    setOpenPanel((prev) => (prev === id ? null : id));
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3 mb-6">
        <Settings size={24} className="text-brand-pink" />
        <h1 className="font-shrikhand text-3xl text-white tracking-wider">CONFIGURAÇÕES</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <div className="flex-1 w-full space-y-2 min-w-0">
          {PANELS.map(({ id, title, icon }) => (
            <AccordionPanel
              key={id}
              title={title}
              icon={icon}
              isOpen={openPanel === id}
              onToggle={() => toggle(id)}
            >
              {renderPanel(id, settings)}
            </AccordionPanel>
          ))}
        </div>

        <div className="w-full lg:w-72 shrink-0">
          <MelhorEnvioSection />
        </div>
      </div>
    </div>
  );
}
