/**
 * Component: LogRow — linha de log de erro com badge de tipo e payload JSON expansível.
 *
 * Exibe timestamp no fuso de Brasília, categoria visual e botão para inspecionar payload
 * já sanitizado pelo helper `logSystemError`.
 *
 * Usado em: features/admin/components/logs/LogsClient.tsx.
 */
"use client";

import { useState } from "react";
import { AlertCircle, Bug, ChevronDown, ChevronRight, Info, Zap } from "lucide-react";
import type { ErrorLog } from "@features/admin/services/logsList.service";
import { fmtDateTime } from "@features/admin/utils/formatDate";

const EVENT_TYPE_META: Record<string, { color: string; bg: string; icon: typeof Bug }> = {
  payment_error: { color: "text-red-400", bg: "bg-red-400/10 border-red-400/30", icon: AlertCircle },
  webhook_error: { color: "text-orange-400", bg: "bg-orange-400/10 border-orange-400/30", icon: Zap },
  shipping_error: { color: "text-brand-pink", bg: "bg-brand-pink/10 border-brand-pink/30", icon: AlertCircle },
  email_error: { color: "text-[#FFD700]", bg: "bg-[#FFD700]/10 border-[#FFD700]/30", icon: Info },
  auth_error: { color: "text-brand-pink", bg: "bg-brand-pink/10 border-brand-pink/30", icon: AlertCircle },
  system: { color: "text-white/40", bg: "bg-white/5 border-white/10", icon: Bug },
};

function EventTypeBadge({ type }: { type: string }) {
  const meta = EVENT_TYPE_META[type] ?? { color: "text-white/40", bg: "bg-white/5 border-white/10", icon: Bug };
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest border ${meta.bg} ${meta.color} whitespace-nowrap`}>
      <Icon size={11} />
      {type}
    </span>
  );
}

export function LogRow({ log }: { log: ErrorLog }) {
  const [expanded, setExpanded] = useState(false);
  const hasPayload = Boolean(log.payload && Object.keys(log.payload).length > 0);

  return (
    <>
      <tr
        className={`border-b border-white/5 transition-colors hover:bg-brand-pink/3 ${hasPayload ? "cursor-pointer" : ""} ${expanded ? "bg-[#0a0a0a]" : ""}`}
        onClick={() => hasPayload && setExpanded((v) => !v)}
      >
        <td className="px-4 py-3 font-mono text-[11px] text-white/40 whitespace-nowrap">{fmtDateTime(log.created_at)}</td>
        <td className="px-4 py-3"><EventTypeBadge type={log.event_type} /></td>
        <td className="px-4 py-3 font-mono text-[12px] text-white/65 max-w-md">
          <span className="truncate block max-w-sm">
            {log.error_message ?? <span className="text-white/25 italic">sem mensagem</span>}
          </span>
        </td>
        <td className="px-4 py-3">
          {hasPayload ? (
            <button
              type="button"
              className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-brand-pink/60 hover:text-brand-pink transition-colors cursor-pointer"
            >
              {expanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
              payload
            </button>
          ) : (
            <span className="font-mono text-[10px] text-white/20">—</span>
          )}
        </td>
      </tr>
      {expanded && hasPayload && (
        <tr className="border-b border-white/10 bg-[#0a0a0a]">
          <td colSpan={4} className="px-4 py-3">
            <pre className="font-mono text-[11px] text-brand-pink/70 overflow-x-auto max-h-56 leading-relaxed whitespace-pre-wrap break-all">
              {JSON.stringify(log.payload, null, 2)}
            </pre>
          </td>
        </tr>
      )}
    </>
  );
}
