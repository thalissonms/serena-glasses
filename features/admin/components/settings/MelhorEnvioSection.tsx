"use client";
/**
 * Component: MelhorEnvioSection — card de saúde OAuth e reconexão da integração Melhor Envio.
 *
 * Consulta `/api/admin/melhor-envio/health` e mantém o botão `[ RECONECTAR ]` sempre visível
 * para permitir troca de conta ou renovação de token mesmo quando já conectado.
 *
 * Usado em: features/admin/components/integrations/MelhorEnvioIntegrationClient.tsx.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { CheckCircle2, Loader2, RefreshCw, Truck, XCircle } from "lucide-react";

interface HealthData {
  connected: boolean;
  account_email: string | null;
}

export function MelhorEnvioSection() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchHealth() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/melhor-envio/health");
      const data = (await res.json()) as HealthData;
      setHealth({
        connected: Boolean(data.connected),
        account_email: data.account_email ?? null,
      });
    } catch {
      setHealth({ connected: false, account_email: null });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchHealth();
  }, []);

  const isConnected = Boolean(health?.connected);

  return (
    <div className="relative border border-brand-pink/30 bg-[#050505] shadow-[inset_0_0_15px_rgba(255,0,182,0.05)] rounded-none">
      <span className="pointer-events-none absolute -top-px -left-px w-1 h-1 bg-brand-pink" />
      <span className="pointer-events-none absolute -top-px -right-px w-1 h-1 bg-brand-pink" />
      <span className="pointer-events-none absolute -bottom-px -left-px w-1 h-1 bg-brand-pink" />
      <span className="pointer-events-none absolute -bottom-px -right-px w-1 h-1 bg-brand-pink" />
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Truck size={16} className="text-brand-pink/70" />
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-brand-pink/70">
            {"// Status OAuth"}
          </span>
        </div>
        <button
          type="button"
          onClick={fetchHealth}
          disabled={loading}
          aria-label="Atualizar status Melhor Envio"
          className="text-white/30 hover:text-brand-pink transition-colors cursor-pointer disabled:opacity-30"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
        </button>
      </div>
      <div className="px-5 py-5 space-y-4">
        {loading ? (
          <div className="flex items-center gap-2">
            <Loader2 size={16} className="text-white/30 animate-spin" />
            <span className="font-mono text-[12px] text-white/30">Verificando...</span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {isConnected ? (
                <CheckCircle2 size={17} className="text-emerald-400 shrink-0" />
              ) : (
                <XCircle size={17} className="text-[#FFD700] shrink-0" />
              )}
              <span
                className={clsx(
                  "font-mono text-[13px] font-semibold uppercase tracking-wider",
                  isConnected ? "text-emerald-400" : "text-[#FFD700]",
                )}
              >
                {isConnected ? "Conectado" : "Desconectado"}
              </span>
            </div>
            {health?.account_email && (
              <p className="font-mono text-[12px] text-white/50 break-all">
                {health.account_email}
              </p>
            )}
            <Link
              href="/api/admin/melhor-envio/oauth/start"
              className={clsx(
                "inline-flex items-center justify-center font-mono text-[11px] uppercase tracking-widest border px-3.5 py-2 transition-colors rounded-none",
                isConnected
                  ? "border-brand-pink/40 text-brand-pink bg-brand-pink/5 hover:bg-brand-pink/15 hover:border-brand-pink"
                  : "border-[#FFD700]/40 text-[#FFD700] bg-[#FFD700]/5 hover:bg-[#FFD700]/15 hover:border-[#FFD700]",
              )}
            >
              [ RECONECTAR ]
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
