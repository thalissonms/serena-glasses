"use client";
/**
 * Component: LogsClient — tabela paginada de `error_logs` com filtros server-side e limpeza.
 *
 * Sincroniza filtros e página via URL, exibe KPIs reais do banco e permite limpar registros
 * com mais de 30 dias via `DELETE /api/admin/logs?days=30` com confirmação em Modal.
 *
 * Usado em: src/app/admin/(app)/logs/page.tsx.
 */
import { type FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronLeft, ChevronRight, FileText, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { LogRow } from "@features/admin/components/logs/LogRow";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import { Button } from "@features/admin/components/primitives/Button";
import { Modal } from "@features/admin/components/primitives/Modal";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import type { LogsListResult } from "@features/admin/services/logsList.service";

interface LogsFiltersState {
  eventType: string;
  search: string;
  dateFrom: string;
  dateTo: string;
}

interface LogsClientProps {
  data: LogsListResult;
  initialFilters: LogsFiltersState;
}

const CLEANUP_DAYS = 30;

function buildLogsUrl(filters: LogsFiltersState, page: number): string {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (filters.eventType && filters.eventType !== "all") params.set("type", filters.eventType);
  if (filters.search.trim()) params.set("q", filters.search.trim());
  if (filters.dateFrom) params.set("from", filters.dateFrom);
  if (filters.dateTo) params.set("to", filters.dateTo);
  const qs = params.toString();
  return qs ? `/admin/logs?${qs}` : "/admin/logs";
}

export function LogsClient({ data, initialFilters }: LogsClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialFilters.search);
  const [typeFilter, setTypeFilter] = useState(initialFilters.eventType || "all");
  const [dateFrom, setDateFrom] = useState(initialFilters.dateFrom);
  const [dateTo, setDateTo] = useState(initialFilters.dateTo);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cleaning, setCleaning] = useState(false);

  const pageTopType = useMemo(() => {
    const acc: Record<string, number> = {};
    for (const log of data.items) {
      acc[log.event_type] = (acc[log.event_type] ?? 0) + 1;
    }
    return Object.entries(acc).sort(([, a], [, b]) => b - a)[0]?.[0] ?? "—";
  }, [data.items]);

  const hasActiveFilters = Boolean(
    initialFilters.search ||
      (initialFilters.eventType && initialFilters.eventType !== "all") ||
      initialFilters.dateFrom ||
      initialFilters.dateTo,
  );

  function applyFilters(next: LogsFiltersState, page = 1) {
    router.push(buildLogsUrl(next, page));
  }

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    applyFilters({ eventType: typeFilter, search, dateFrom, dateTo }, 1);
  }

  function handleReset() {
    setSearch("");
    setTypeFilter("all");
    setDateFrom("");
    setDateTo("");
    router.push("/admin/logs");
  }

  async function handleCleanup() {
    setCleaning(true);
    try {
      const res = await fetch(`/api/admin/logs?days=${CLEANUP_DAYS}`, { method: "DELETE" });
      const body = (await res.json().catch(() => null)) as { ok?: boolean; deleted?: number; error?: string } | null;
      if (!res.ok || !body?.ok) {
        toast.error(body?.error ?? "Erro ao limpar logs antigos.");
        return;
      }
      const deleted = body.deleted ?? 0;
      toast.success(
        deleted === 0
          ? `Nenhum log com mais de ${CLEANUP_DAYS} dias para remover.`
          : `${deleted} log${deleted === 1 ? "" : "s"} removido${deleted === 1 ? "" : "s"} com sucesso.`,
      );
      setConfirmOpen(false);
      router.push("/admin/logs");
      router.refresh();
    } catch {
      toast.error("Falha de comunicação ao limpar logs antigos.");
    } finally {
      setCleaning(false);
    }
  }

  const startIndex = data.total === 0 ? 0 : (data.page - 1) * data.pageSize + 1;
  const endIndex = Math.min(data.page * data.pageSize, data.total);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={FileText}
        title="Logs de Erro"
        subtitle={`${data.total} evento${data.total === 1 ? "" : "s"} registrado${data.total === 1 ? "" : "s"} · payloads sanitizados`}
        actions={
          <Button
            variant="danger"
            size="sm"
            onClick={() => setConfirmOpen(true)}
            disabled={cleaning}
          >
            <Trash2 size={13} />
            [ LIMPAR LOGS &gt; {CLEANUP_DAYS} DIAS ]
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {[
          { label: "Total Filtrado", value: data.total, color: "text-white/80", mono: false },
          { label: "Tipos Recentes", value: data.eventTypes.length, color: "text-brand-pink", mono: false },
          { label: "Mais Freq. (pág.)", value: pageTopType, color: "text-brand-pink", mono: true },
          { label: "Críticos (global)", value: data.criticalCount, color: "text-red-400", mono: false },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="border border-brand-pink/30 bg-[#050505] px-5 py-4 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/30 mb-1">
              {`// ${kpi.label}`}
            </p>
            <p className={`font-mono ${kpi.mono ? "text-[13px] truncate" : "text-2xl"} ${kpi.color}`}>
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSearchSubmit} className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar mensagem ou tipo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-4 py-2 bg-[#050505] border border-white/10 focus:border-brand-pink/40 font-mono text-[13px] text-white/80 placeholder:text-white/25 outline-none transition-colors w-64 rounded-none"
          />
        </div>
        <div className="relative">
          <select
            value={typeFilter}
            onChange={(e) => {
              const nextType = e.target.value;
              setTypeFilter(nextType);
              applyFilters({ eventType: nextType, search, dateFrom, dateTo }, 1);
            }}
            className="appearance-none pl-3 pr-8 py-2 bg-[#050505] border border-white/10 focus:border-brand-pink/40 font-mono text-[13px] text-white/65 outline-none transition-colors cursor-pointer rounded-none"
          >
            <option value="all">Todos os tipos</option>
            {data.eventTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/25 pointer-events-none" />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              const nextFrom = e.target.value;
              setDateFrom(nextFrom);
              applyFilters({ eventType: typeFilter, search, dateFrom: nextFrom, dateTo }, 1);
            }}
            className="px-3 py-2 bg-[#050505] border border-white/10 focus:border-brand-pink/30 font-mono text-[12px] text-white/60 outline-none transition-colors rounded-none"
          />
          <span className="font-mono text-[11px] text-white/25">até</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => {
              const nextTo = e.target.value;
              setDateTo(nextTo);
              applyFilters({ eventType: typeFilter, search, dateFrom, dateTo: nextTo }, 1);
            }}
            className="px-3 py-2 bg-[#050505] border border-white/10 focus:border-brand-pink/30 font-mono text-[12px] text-white/60 outline-none transition-colors rounded-none"
          />
        </div>
        <Button type="submit" variant="secondary" size="sm">
          [ FILTRAR ]
        </Button>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            className="font-mono text-[11px] uppercase tracking-widest text-white/35 hover:text-white/70 transition-colors border border-white/10 px-3 py-2 cursor-pointer"
          >
            [ LIMPAR ]
          </button>
        )}
      </form>

      {data.items.length === 0 ? (
        <AsciiEmpty
          message="Nenhum log encontrado"
          description={
            hasActiveFilters
              ? "Ajuste os filtros para visualizar eventos"
              : "Nenhuma falha operacional registrada até o momento"
          }
        />
      ) : (
        <div className="border border-white/10 overflow-x-auto bg-[#050505]">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#000000] border-b border-brand-pink/30 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
                {["TIMESTAMP", "TIPO", "MENSAGEM", "PAYLOAD"].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 font-normal text-left whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.items.map((log) => (
                <LogRow key={log.id} log={log} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-white/5">
        <p className="font-mono text-[11px] text-white/30 uppercase tracking-[0.2em]">
          {`// Exibindo ${startIndex}-${endIndex} de ${data.total} · clique em payload para expandir JSON`}
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={data.page <= 1}
            onClick={() => applyFilters(initialFilters, data.page - 1)}
          >
            <ChevronLeft size={14} />
            Anterior
          </Button>
          <span className="font-mono text-[11px] uppercase tracking-widest text-white/50 px-3">
            {`Página ${data.page} de ${data.totalPages}`}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={data.page >= data.totalPages}
            onClick={() => applyFilters(initialFilters, data.page + 1)}
          >
            Próxima
            <ChevronRight size={14} />
          </Button>
        </div>
      </div>

      <Modal
        open={confirmOpen}
        onOpenChange={(next) => {
          if (!cleaning) setConfirmOpen(next);
        }}
        title="Limpar Logs Antigos"
        description={`Ação irreversível · retenção ${CLEANUP_DAYS} dias`}
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              disabled={cleaning}
              onClick={() => setConfirmOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={cleaning}
              onClick={handleCleanup}
            >
              Confirmar Limpeza
            </Button>
          </>
        }
      >
        <p className="font-mono text-[12px] text-white/65 leading-relaxed">
          Todos os registros de <span className="text-brand-pink">public.error_logs</span> com mais de{" "}
          <span className="text-white font-bold">{CLEANUP_DAYS} dias</span> serão removidos permanentemente do banco.
        </p>
      </Modal>
    </div>
  );
}
