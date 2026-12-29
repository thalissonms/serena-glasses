"use client";
/**
 * Component: WhatsappIntegrationClient — configuração do botão flutuante e preview ao vivo `wa.me`.
 *
 * Reaproveita WhatsappSection e sincroniza o cartão de preview dinâmico com link testável
 * gerado a partir dos dígitos do telefone e mensagem codificada.
 *
 * Usado em: src/app/admin/(app)/integrations/whatsapp/page.tsx.
 */

import { useCallback, useMemo, useState } from "react";
import { ExternalLink, MessageCircle } from "lucide-react";
import { CornerPanel } from "@features/admin/components/integrations/IntegrationBits";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import { WhatsappSection } from "@features/admin/components/settings/WhatsappSection";
import type { SettingValue } from "@shared/schemas/siteSettings.schema";

interface WhatsappIntegrationClientProps {
  raw?: SettingValue<"whatsapp"> | null;
}

interface PreviewState {
  phone: string;
  message_pt: string;
}

export function WhatsappIntegrationClient({ raw }: WhatsappIntegrationClientProps) {
  const [preview, setPreview] = useState<PreviewState>({
    phone: raw?.phone ?? "",
    message_pt: raw?.message_pt ?? "",
  });

  const handlePreviewChange = useCallback((next: PreviewState) => {
    setPreview(next);
  }, []);

  const { digits, waUrl } = useMemo(() => {
    const cleanDigits = preview.phone.replace(/\D/g, "");
    const message = preview.message_pt.trim();
    if (cleanDigits.length < 10) {
      return { digits: cleanDigits, waUrl: "" };
    }
    const query = message ? `?text=${encodeURIComponent(message)}` : "";
    return { digits: cleanDigits, waUrl: `https://wa.me/${cleanDigits}${query}` };
  }, [preview.phone, preview.message_pt]);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={MessageCircle}
        title="WhatsApp"
        subtitle="site_settings.whatsapp // botão flutuante e gerador de link wa.me"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <CornerPanel title="Configuração do Botão" className="lg:col-span-2">
          <WhatsappSection raw={raw} onPreviewChange={handlePreviewChange} />
        </CornerPanel>

        <CornerPanel title="Preview ao Vivo">
          <div className="space-y-4">
            <div className="border border-white/10 bg-[#0a0a0a] p-3.5 rounded-none space-y-1.5">
              <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-white/35">
                {"// URL Gerada"}
              </p>
              <p className="font-mono text-[12px] text-white/80 break-all">
                {waUrl || "Informe ao menos 10 dígitos no telefone."}
              </p>
            </div>

            <div className="border border-white/10 bg-[#0a0a0a] p-3.5 rounded-none space-y-1.5">
              <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-white/35">
                {"// Mensagem Pré-preenchida"}
              </p>
              <p className="font-mono text-[12px] text-white/60 whitespace-pre-wrap wrap-break-word">
                {preview.message_pt.trim() || "Sem mensagem inicial."}
              </p>
            </div>

            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 border border-brand-pink/40 bg-brand-pink/10 text-brand-pink font-mono text-[11px] uppercase tracking-widest px-4 py-2.5 hover:bg-brand-pink/20 hover:border-brand-pink transition-colors rounded-none"
              >
                <ExternalLink size={14} />
                [ TESTAR LINK ]
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="w-full inline-flex items-center justify-center gap-2 border border-white/10 bg-[#0a0a0a] text-white/25 font-mono text-[11px] uppercase tracking-widest px-4 py-2.5 rounded-none cursor-not-allowed"
              >
                <ExternalLink size={14} />
                [ TESTAR LINK ]
              </button>
            )}

            {digits && (
              <p className="font-mono text-[10px] text-white/30 text-center">
                {`Dígitos detectados: ${digits.length}`}
              </p>
            )}
          </div>
        </CornerPanel>
      </div>
    </div>
  );
}
