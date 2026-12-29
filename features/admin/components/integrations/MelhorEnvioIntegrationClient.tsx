"use client";
/**
 * Component: MelhorEnvioIntegrationClient — painel operacional da integração Melhor Envio.
 *
 * Reutiliza MelhorEnvioSection (com reconexão OAuth sempre visível), exibe ambiente ativo,
 * resumo read-only da embalagem/frete e URL de webhook copiável.
 *
 * Usado em: src/app/admin/(app)/integrations/melhor-envio/page.tsx.
 */

import { clsx } from "clsx";
import { Truck } from "lucide-react";
import {
  CornerPanel,
  EnvChecklistRow,
  WebhookUrlCard,
} from "@features/admin/components/integrations/IntegrationBits";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import { MelhorEnvioSection } from "@features/admin/components/settings/MelhorEnvioSection";
import type { MelhorEnvioIntegrationInfo } from "@features/admin/types/integrations.types";

interface MelhorEnvioIntegrationClientProps {
  info: MelhorEnvioIntegrationInfo;
}

export function MelhorEnvioIntegrationClient({ info }: MelhorEnvioIntegrationClientProps) {
  const isSandbox = info.envLabel === "SANDBOX";

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Truck}
        title="Melhor Envio"
        subtitle="OAuth, cotação de frete, etiquetas e webhook de rastreio"
        actions={
          <span
            className={clsx(
              "inline-flex items-center px-3 py-1 font-mono text-[11px] uppercase tracking-widest border rounded-none whitespace-nowrap",
              isSandbox
                ? "text-[#FFD700] border-[#FFD700]/40 bg-[#FFD700]/5"
                : "text-emerald-400 border-emerald-500/40 bg-emerald-500/5",
            )}
          >
            {`[ ${info.envLabel} ]`}
          </span>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-1">
          <MelhorEnvioSection />
        </div>

        <div className="lg:col-span-2 space-y-6">
          <CornerPanel title="Ambiente e Endpoint Ativo">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-white/10 bg-[#0a0a0a] p-4 rounded-none">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35">
                  {"// Ambiente"}
                </p>
                <p
                  className={clsx(
                    "font-mono text-lg font-bold uppercase tracking-wider mt-1",
                    isSandbox ? "text-[#FFD700]" : "text-emerald-400",
                  )}
                >
                  {info.envLabel}
                </p>
              </div>
              <div className="border border-white/10 bg-[#0a0a0a] p-4 rounded-none">
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35">
                  {"// API Base URL"}
                </p>
                <p className="font-mono text-[13px] text-white/80 mt-2 break-all">
                  {info.baseUrl}
                </p>
              </div>
            </div>
          </CornerPanel>

          <WebhookUrlCard
            title="Webhook de Rastreio"
            url={info.webhookUrl}
            secretEnvName="MELHOR_ENVIO_WEBHOOK_SECRET"
            secretConfigured={info.webhookSecretConfigured}
          />

          <CornerPanel title="Configuração de Envio (Read-only)">
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Largura", value: `${info.pkg.widthCm} cm` },
                  { label: "Altura", value: `${info.pkg.heightCm} cm` },
                  { label: "Comprimento", value: `${info.pkg.lengthCm} cm` },
                  { label: "Peso Embalagem", value: `${info.pkg.weightG} g` },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="border border-white/10 bg-[#0a0a0a] p-3 rounded-none"
                  >
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/35">
                      {metric.label}
                    </p>
                    <p className="font-mono text-[15px] text-white mt-1">{metric.value}</p>
                  </div>
                ))}
              </div>

              <EnvChecklistRow
                envName="STORE_CEP"
                configured={info.storeCepConfigured}
                hint="CEP de origem usado nas cotações do Melhor Envio"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="border border-white/10 bg-[#0a0a0a] p-4 rounded-none space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35">
                    {"// MELHOR_ENVIO_SERVICES"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {info.services.map((serviceId) => (
                      <span
                        key={serviceId}
                        className="px-2 py-0.5 border border-brand-pink/30 bg-brand-pink/5 font-mono text-[11px] text-brand-pink rounded-none"
                      >
                        {`[ #${serviceId} ]`}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border border-white/10 bg-[#0a0a0a] p-4 rounded-none space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35">
                    {"// FREE_SHIPPING_CITIES"}
                  </p>
                  {info.freeShippingCities.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {info.freeShippingCities.map((city) => (
                        <span
                          key={city}
                          className="px-2 py-0.5 border border-white/15 bg-white/5 font-mono text-[11px] text-white/75 rounded-none"
                        >
                          {city}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="font-mono text-[11px] text-white/30 uppercase tracking-wider">
                      [ Nenhuma cidade configurada ]
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CornerPanel>
        </div>
      </div>
    </div>
  );
}
