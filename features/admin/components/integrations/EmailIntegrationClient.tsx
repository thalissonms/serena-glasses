"use client";
/**
 * Component: EmailIntegrationClient — status do Resend, disparo de teste e preview dos 7 e-mails.
 *
 * Renderiza o HTML real gerado no servidor estritamente dentro de `<iframe sandbox="">`
 * sem scripts ou acesso same-origin.
 *
 * Usado em: src/app/admin/(app)/integrations/email/page.tsx.
 */

import { useState } from "react";
import { clsx } from "clsx";
import { Loader2, Mail, Send } from "lucide-react";
import { toast } from "sonner";
import {
  CornerPanel,
  EnvChecklistRow,
} from "@features/admin/components/integrations/IntegrationBits";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import { inputCls, labelCls } from "@features/admin/components/settings/SettingsShared";
import type { EmailIntegrationInfo } from "@features/admin/types/integrations.types";

interface EmailIntegrationClientProps {
  info: EmailIntegrationInfo;
}

export function EmailIntegrationClient({ info }: EmailIntegrationClientProps) {
  const [selectedId, setSelectedId] = useState(info.templates[0]?.id ?? "");
  const [testEmail, setTestEmail] = useState("");
  const [sending, setSending] = useState(false);

  const activeTemplate =
    info.templates.find((tpl) => tpl.id === selectedId) ?? info.templates[0] ?? null;

  async function handleTestEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!testEmail.trim()) return;
    setSending(true);
    try {
      const res = await fetch("/api/admin/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: testEmail.trim() }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Falha ao enviar e-mail de teste");
      }
      toast.success("E-mail de teste enviado");
      setTestEmail("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao enviar");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Mail}
        title="E-mail (Resend)"
        subtitle="Status de envio, disparo de teste e preview real dos 7 templates transacionais"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CornerPanel title="Checklist Resend">
          <EnvChecklistRow
            envName="RESEND_API_KEY"
            configured={info.resendApiKeyConfigured}
            hint="Chave privada da API Resend (valor nunca exposto)"
          />
          <EnvChecklistRow
            envName="RESEND_FROM_EMAIL"
            configured={info.resendFromEmailConfigured}
            hint="Endereço remetente verificado no domínio"
          />
        </CornerPanel>

        <CornerPanel title="Disparo de E-mail de Teste">
          <form onSubmit={handleTestEmail} className="space-y-4">
            <div>
              <label className={labelCls}>Destinatário</label>
              <input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                className={inputCls}
                placeholder="admin@serenaglasses.com.br"
              />
            </div>
            <button
              type="submit"
              disabled={sending || !testEmail.trim()}
              className="inline-flex items-center gap-2 border-2 border-brand-pink/40 text-brand-pink font-mono text-[12px] uppercase tracking-widest px-4 py-2 hover:bg-brand-pink/10 transition-colors disabled:opacity-30 rounded-none cursor-pointer"
            >
              {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              {sending ? "[ ENVIANDO... ]" : "[ ENVIAR TESTE ]"}
            </button>
          </form>
        </CornerPanel>
      </div>

      <CornerPanel title={`Templates Transacionais (${info.templates.length})`}>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {info.templates.map((tpl) => {
              const isActive = tpl.id === activeTemplate?.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedId(tpl.id)}
                  className={clsx(
                    "px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest border rounded-none transition-colors cursor-pointer",
                    isActive
                      ? "border-brand-pink bg-brand-pink/15 text-brand-pink"
                      : "border-white/10 bg-[#0a0a0a] text-white/45 hover:border-white/30 hover:text-white/80",
                  )}
                >
                  {isActive ? `[ ${tpl.label} ]` : tpl.label}
                </button>
              );
            })}
          </div>

          {activeTemplate && (
            <div className="space-y-3">
              <div className="border border-white/10 bg-[#0a0a0a] px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/35">
                  {"// Assunto"}
                </span>
                <span className="font-mono text-[12px] text-white/80">
                  {activeTemplate.subject}
                </span>
              </div>
              <iframe
                sandbox=""
                srcDoc={activeTemplate.html}
                title={`Preview do e-mail: ${activeTemplate.label}`}
                className="w-full h-[580px] bg-white border border-white/15 rounded-none"
              />
            </div>
          )}
        </div>
      </CornerPanel>
    </div>
  );
}
