/**
 * Component: MelhorEnvioSection — card lateral de saúde Melhor Envio e disparo de e-mail de teste.
 */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, RefreshCw, Send, Truck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { inputCls, labelCls } from "@features/admin/components/settings/SettingsShared";

interface HealthData {
  connected: boolean;
  account_email: string | null;
}

export function MelhorEnvioSection() {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [testEmail, setTestEmail] = useState("");
  const [sending, setSending] = useState(false);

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

  async function handleTestEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!testEmail) return;
    setSending(true);
    try {
      const res = await fetch("/api/admin/test-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: testEmail }),
      });
      if (!res.ok) throw new Error("Falha ao enviar");
      toast.success("E-mail de teste enviado");
      setTestEmail("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro");
    } finally {
      setSending(false);
    }
  }

  const statusColor = health?.connected ? "var(--brand-pink)" : "#FFD700";

  return (
    <div className="space-y-4">
      <div className="border border-brand-pink/30 bg-[#050505] shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <Truck size={17} className="text-brand-pink/60" />
            <span className="font-mono text-[12px] uppercase tracking-widest text-white/50 font-semibold">
              Melhor Envio
            </span>
          </div>
          <button
            type="button"
            onClick={fetchHealth}
            disabled={loading}
            aria-label="Atualizar status Melhor Envio"
            className="text-white/20 hover:text-white/50 transition-colors"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
        <div className="px-4 py-4">
          {loading ? (
            <div className="flex items-center gap-2">
              <Loader2 size={17} className="text-white/20 animate-spin" />
              <span className="font-mono text-[12px] text-white/20">Verificando…</span>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                {health?.connected ? (
                  <CheckCircle2 size={17} style={{ color: statusColor }} />
                ) : (
                  <XCircle size={17} style={{ color: statusColor }} />
                )}
                <span
                  className="font-mono text-[13px] font-semibold uppercase tracking-wider"
                  style={{ color: statusColor }}
                >
                  {health?.connected ? "Conectado" : "Desconectado"}
                </span>
              </div>
              {health?.account_email && (
                <p className="font-mono text-[12px] text-white/40 break-all">
                  {health.account_email}
                </p>
              )}
              {!health?.connected && (
                <Link
                  href="/api/admin/melhor-envio/oauth/start"
                  className="inline-block font-mono text-[12px] uppercase tracking-widest border border-[#FFD700]/40 text-[#FFD700] px-3 py-1.5 hover:border-[#FFD700] transition-colors mt-1"
                >
                  [ RECONECTAR ]
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="border border-brand-pink/30 bg-[#050505] shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
          <Send size={16} className="text-brand-pink/60" />
          <span className="font-mono text-[12px] uppercase tracking-widest text-white/50 font-semibold">
            Test Email
          </span>
        </div>
        <form onSubmit={handleTestEmail} className="px-4 py-4 space-y-3">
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
            disabled={sending || !testEmail}
            className="flex items-center gap-2 border-2 border-brand-pink/40 text-brand-pink font-mono text-[12px] uppercase tracking-widest px-4 py-2 hover:bg-brand-pink/10 transition-colors disabled:opacity-30"
          >
            {sending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            {sending ? "[ ENVIANDO... ]" : "[ ENVIAR TESTE ]"}
          </button>
        </form>
      </div>
    </div>
  );
}
