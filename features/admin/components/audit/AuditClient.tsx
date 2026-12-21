/**
 * Component: AuditClient — visualização de log de auditoria administrativa com diff expansível.
 */
"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, ClipboardList, Search } from "lucide-react";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import { AUDIT_ACTION_STYLE, MOCK_AUDIT_LOGS } from "@features/admin/consts/auditMock.const";

function fmtTs(ts: string) {
  return new Date(ts).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export function AuditClient() {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [expanded, setExpanded] = useState<string | null>(null);

  const rows = useMemo(() => {
    let list = MOCK_AUDIT_LOGS;
    if (actionFilter !== "all") list = list.filter((r) => r.action === actionFilter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.admin_email.includes(q) ||
          r.target_type.includes(q) ||
          r.target_id.toLowerCase().includes(q) ||
          r.action.toLowerCase().includes(q),
      );
    }
    return list;
  }, [search, actionFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-brand-pink/20 bg-brand-pink/4 mb-1 self-start">
          <span className="w-1.5 h-1.5 rounded-none bg-brand-pink animate-neon-pulse" aria-hidden="true" />
          <span
            className="font-mono text-[10px] uppercase tracking-[0.3em] font-bold"
            style={{ background: "linear-gradient(90deg, var(--brand-pink), #7FD8FF, #FFD700)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}
          >
            Requer tabela audit_logs
          </span>
        </div>
        <div className="flex items-center gap-3">
          <ClipboardList size={18} className="text-brand-pink" />
          <h1 className="font-shrikhand text-2xl text-white tracking-wide">Log de Auditoria</h1>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/25">
          {"// Rastreia todas as ações admin com diff · dados abaixo são demonstrativos"}
        </p>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por email, tipo, ID..."
            className="pl-8 pr-4 py-2 bg-[#050505] border border-white/8 focus:border-brand-pink/40 font-mono text-[13px] text-white/60 placeholder:text-white/15 outline-none w-72 transition-colors"
          />
        </div>
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="appearance-none pl-3 pr-8 py-2 bg-[#050505] border border-white/8 focus:border-brand-pink/40 font-mono text-[13px] text-white/40 outline-none transition-colors cursor-pointer"
        >
          <option value="all">Todas as ações</option>
          <option value="UPDATE">UPDATE</option>
          <option value="CREATE">CREATE</option>
          <option value="DELETE">DELETE</option>
          <option value="REFUND">REFUND</option>
        </select>
        <span className="font-mono text-[11px] text-white/20 ml-auto">
          {rows.length} evento{rows.length !== 1 ? "s" : ""} (mock)
        </span>
      </div>

      {rows.length === 0 ? (
        <AsciiEmpty message="Nenhum evento encontrado" />
      ) : (
        <div className="border border-white/5 overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#000000] border-b border-brand-pink/30 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
                {["", "TIMESTAMP", "ADMIN", "AÇÃO", "TIPO", "ID ALVO"].map((h) => (
                  <th key={h} className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/25 font-normal border-b border-white/5 text-left whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <Fragment key={row.id}>
                  <tr
                    className="border-b border-white/3 bg-[#050505] cursor-pointer transition-colors hover:bg-white/3"
                    onClick={() => setExpanded(expanded === row.id ? null : row.id)}
                  >
                    <td className="px-3 py-3 text-white/20">
                      {expanded === row.id ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-white/30 whitespace-nowrap">{fmtTs(row.timestamp)}</td>
                    <td className="px-4 py-3 font-mono text-[12px] text-brand-pink/40">{row.admin_email}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest border ${AUDIT_ACTION_STYLE[row.action] ?? "border-white/10 text-white/30"}`}>
                        {row.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[12px] text-white/30">{row.target_type}</td>
                    <td className="px-4 py-3 font-mono text-[12px] text-brand-pink/30">{row.target_id}</td>
                  </tr>
                  {expanded === row.id && (
                    <tr className="bg-[#050505] border-b border-white/5 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
                      <td colSpan={6} className="px-6 py-4">
                        <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/20 mb-2">{"// diff"}</p>
                        <pre className="font-mono text-[11px] text-brand-pink/50 whitespace-pre-wrap leading-relaxed">{row.diff}</pre>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="font-mono text-[10px] text-white/12 text-center uppercase tracking-[0.3em]">
        {"// Dados demonstrativos — funcionalidade requer criação da tabela audit_logs"}
      </p>
    </div>
  );
}
