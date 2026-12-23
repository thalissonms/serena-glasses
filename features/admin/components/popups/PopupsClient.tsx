"use client";
/**
 * Component: PopupsClient — gestão dedicada do pop-up de captura de leads e cupom.
 *
 * Reaproveita PopupCaptureSection conectado a `site_settings.popup_capture` dentro do layout
 * Cyber Terminal com PageHeader.
 *
 * Usado em: src/app/admin/(app)/popups/page.tsx.
 */

import { MousePointerClick } from "lucide-react";
import { CornerPanel } from "@features/admin/components/integrations/IntegrationBits";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import { PopupCaptureSection } from "@features/admin/components/settings/PopupCaptureSection";
import type { SettingValue } from "@shared/schemas/siteSettings.schema";

interface PopupsClientProps {
  raw?: SettingValue<"popup_capture"> | null;
}

export function PopupsClient({ raw }: PopupsClientProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={MousePointerClick}
        title="Pop-up de Captura"
        subtitle="site_settings.popup_capture // captação de leads e cupom de boas-vindas"
      />
      <CornerPanel title="Configuração do Pop-up">
        <PopupCaptureSection raw={raw} />
      </CornerPanel>
    </div>
  );
}
