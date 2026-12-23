"use client";
/**
 * Component: IntegrationBits — blocos reutilizáveis das telas de integrações e pop-ups.
 *
 * Fornece container Cyber Terminal com cantos 2x2px, linhas de checklist booleano de env vars
 * e card de URL de webhook copiável com status do segredo.
 *
 * Usado em: MelhorEnvioIntegrationClient, MercadoPagoIntegrationClient, EmailIntegrationClient, PixelsIntegrationClient, WhatsappIntegrationClient e PopupsClient.
 */

import { useState, type ReactNode } from "react";
import { clsx } from "clsx";
import { Check, CheckCircle2, Copy, XCircle } from "lucide-react";
import { toast } from "sonner";

interface CornerPanelProps {
  title?: string;
  children: ReactNode;
  className?: string;
  headerRight?: ReactNode;
}

export function CornerPanel({ title, children, className, headerRight }: CornerPanelProps) {
  return (
    <div
      className={clsx(
        "relative border border-brand-pink/30 bg-[#050505] shadow-[inset_0_0_15px_rgba(255,0,182,0.05)] rounded-none",
        className,
      )}
    >
      <span className="pointer-events-none absolute -top-px -left-px w-1 h-1 bg-brand-pink" />
      <span className="pointer-events-none absolute -top-px -right-px w-1 h-1 bg-brand-pink" />
      <span className="pointer-events-none absolute -bottom-px -left-px w-1 h-1 bg-brand-pink" />
      <span className="pointer-events-none absolute -bottom-px -right-px w-1 h-1 bg-brand-pink" />
      {(title || headerRight) && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-white/10">
          {title ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-brand-pink/70">
              {`// ${title}`}
            </span>
          ) : (
            <span />
          )}
          {headerRight}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}

interface EnvChecklistRowProps {
  envName: string;
  configured: boolean;
  hint?: string;
}

export function EnvChecklistRow({ envName, configured, hint }: EnvChecklistRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-white/5 last:border-b-0">
      <div className="min-w-0">
        <p className="font-mono text-[12px] text-white/80 break-all">{envName}</p>
        {hint && <p className="font-mono text-[10px] text-white/30 mt-0.5">{hint}</p>}
      </div>
      <span
        className={clsx(
          "inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest border rounded-none shrink-0 whitespace-nowrap",
          configured
            ? "text-emerald-400 border-emerald-500/40 bg-emerald-500/5"
            : "text-[#FFD700] border-[#FFD700]/40 bg-[#FFD700]/5",
        )}
      >
        {configured ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
        {configured ? "[ CONFIGURADA ]" : "[ AUSENTE ]"}
      </span>
    </div>
  );
}

interface WebhookUrlCardProps {
  title: string;
  url: string;
  secretEnvName: string;
  secretConfigured: boolean;
}

export function WebhookUrlCard({
  title,
  url,
  secretEnvName,
  secretConfigured,
}: WebhookUrlCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("URL do webhook copiada");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Não foi possível copiar a URL");
    }
  }

  return (
    <CornerPanel title={title}>
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            readOnly
            value={url}
            aria-label={title}
            className="flex-1 min-w-0 bg-[#0a0a0a] border border-white/10 px-3 py-2 font-mono text-[12px] text-white/80 outline-none rounded-none"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 border border-brand-pink/40 bg-brand-pink/10 text-brand-pink font-mono text-[11px] uppercase tracking-widest px-4 py-2 hover:bg-brand-pink/20 hover:border-brand-pink transition-colors rounded-none cursor-pointer shrink-0"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? "[ COPIADO ]" : "[ COPIAR ]"}
          </button>
        </div>
        <EnvChecklistRow
          envName={secretEnvName}
          configured={secretConfigured}
          hint="Validação de assinatura do webhook (valor nunca exibido)"
        />
      </div>
    </CornerPanel>
  );
}
