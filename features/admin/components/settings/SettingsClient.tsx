"use client";
/**
 * Component: SettingsClient — painel enxuto de regras comerciais e operação da loja.
 *
 * Exibe somente as 3 seções de loja (`free_shipping`, `installments_bulk` e `maintenance`),
 * mantendo marketing e integrações externas nas rotas dedicadas.
 *
 * Usado em: src/app/admin/(app)/settings/page.tsx.
 */

import { useState } from "react";
import { AlertTriangle, CreditCard, Settings, Truck } from "lucide-react";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import { FreeShippingSection } from "@features/admin/components/settings/FreeShippingSection";
import { InstallmentsSection } from "@features/admin/components/settings/InstallmentsSection";
import { MaintenanceSection } from "@features/admin/components/settings/MaintenanceSection";
import { AccordionPanel } from "@features/admin/components/settings/SettingsShared";
import type { SettingsMap } from "@shared/schemas/siteSettings.schema";

const PANELS = [
  { id: "free_shipping", title: "Frete Grátis", icon: Truck },
  { id: "installments_bulk", title: "Parcelamento em Massa", icon: CreditCard },
  { id: "maintenance", title: "Modo Manutenção", icon: AlertTriangle },
] as const;

type PanelId = (typeof PANELS)[number]["id"];

function renderPanel(id: PanelId, settings: SettingsMap) {
  switch (id) {
    case "free_shipping":
      return <FreeShippingSection raw={settings.free_shipping} />;
    case "installments_bulk":
      return <InstallmentsSection raw={settings.installments_bulk} />;
    case "maintenance":
      return <MaintenanceSection raw={settings.maintenance} />;
  }
}

export default function SettingsClient({ settings }: { settings: SettingsMap }) {
  const [openPanel, setOpenPanel] = useState<PanelId | null>("free_shipping");

  function toggle(id: PanelId) {
    setOpenPanel((prev) => (prev === id ? null : id));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Settings}
        title="Configurações"
        subtitle="Regras comerciais e operação da loja // frete grátis, parcelamento e manutenção"
      />

      <div className="space-y-2">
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
    </div>
  );
}
