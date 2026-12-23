"use client";
/**
 * Component: PixelsIntegrationClient — configuração unificada de Meta, GA4 e TikTok Pixel.
 *
 * Reaproveita PixelsSection conectado a `site_settings.pixels` com PageHeader Cyber Terminal.
 *
 * Usado em: src/app/admin/(app)/integrations/pixels/page.tsx.
 */

import { Zap } from "lucide-react";
import { CornerPanel } from "@features/admin/components/integrations/IntegrationBits";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import { PixelsSection } from "@features/admin/components/settings/PixelsSection";
import type { SettingValue } from "@shared/schemas/siteSettings.schema";

interface PixelsIntegrationClientProps {
  raw?: SettingValue<"pixels"> | null;
}

export function PixelsIntegrationClient({ raw }: PixelsIntegrationClientProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Zap}
        title="Pixels & Analytics"
        subtitle="site_settings.pixels // Meta Pixel, Google Analytics 4 e TikTok Pixel"
      />
      <CornerPanel title="IDs de Rastreamento">
        <PixelsSection raw={raw} />
      </CornerPanel>
    </div>
  );
}
