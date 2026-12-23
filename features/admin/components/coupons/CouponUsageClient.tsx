"use client";
/**
 * Component: CouponUsageClient — dashboard analítico e histórico de resgates de cupons.
 *
 * Filtra por código do cupom e período, exibe ranking Top 10 e tabela de resgates
 * com link direto para /admin/orders/[order_id].
 *
 * Usado em: src/app/admin/(app)/coupons/usage/page.tsx.
 */
import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Percent, Search, Tag, TrendingDown, Users, X } from "lucide-react";
import {
  CouponUsageCard,
  formatCouponBRL,
  type CouponStat,
} from "@features/admin/components/coupons/CouponUsageCard";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import { Input } from "@features/admin/components/primitives/Input";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import { fmtDate } from "@features/admin/utils/formatDate";

export interface CouponUsageRecord {
  id: string;
  coupon_id: string;
  coupon_code: string;
  discount_type: string;
  order_id: string | null;
  user_email: string | null;
  discount_amount_cents: number;
  created_at: string;
}

export function CouponUsageClient({ usages }: { usages: CouponUsageRecord[] }) {
  const [couponQuery, setCouponQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const filtered = useMemo(() => {
    const codeNeedle = couponQuery.trim().toLowerCase();
    return usages.filter((u) => {
      if (codeNeedle && !u.coupon_code.toLowerCase().includes(codeNeedle)) return false;
      if (dateFrom && u.created_at < dateFrom) return false;
      if (dateTo && u.created_at > `${dateTo}T23:59:59`) return false;
      return true;
    });
  }, [usages, couponQuery, dateFrom, dateTo]);

  const stats = useMemo<CouponStat[]>(() => {
    const map = new Map<string, CouponStat>();
    for (const u of filtered) {
      if (!map.has(u.coupon_code)) {
        map.set(u.coupon_code, {
          coupon_id: u.coupon_id,
          coupon_code: u.coupon_code,
          discount_type: u.discount_type,
          total_uses: 0,
          total_discount_cents: 0,
          top_emails: [],
        });
      }
      const s = map.get(u.coupon_code)!;
      s.total_uses += 1;
      s.total_discount_cents += u.discount_amount_cents;
      if (u.user_email && !s.top_emails.includes(u.user_email)) s.top_emails.push(u.user_email);
    }
    return Array.from(map.values())
      .sort((a, b) => b.total_discount_cents - a.total_discount_cents)
      .slice(0, 10);
  }, [filtered]);

  const totals = useMemo(
    () => ({
      totalUses: filtered.length,
      totalDiscount: filtered.reduce((s, u) => s + u.discount_amount_cents, 0),
      uniqueCoupons: new Set(filtered.map((u) => u.coupon_code)).size,
      uniqueEmails: new Set(filtered.map((u) => u.user_email).filter(Boolean)).size,
    }),
    [filtered],
  );

  const hasFilters = Boolean(couponQuery.trim() || dateFrom || dateTo);
  const maxDiscount = stats[0]?.total_discount_cents ?? 1;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Tag}
        title="Uso de Cupons"
        subtitle="Top 10 cupons por desconto e histórico de resgates"
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {[
          { label: "Total de Usos", value: totals.totalUses, color: "text-white/60", icon: Tag },
          {
            label: "Desconto Total",
            value: formatCouponBRL(totals.totalDiscount),
            color: "text-brand-pink",
            icon: TrendingDown,
          },
          {
            label: "Cupons Únicos",
            value: totals.uniqueCoupons,
            color: "text-brand-pink",
            icon: Percent,
          },
          {
            label: "Clientes Únicos",
            value: totals.uniqueEmails,
            color: "text-[#FFD700]",
            icon: Users,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="border border-white/5 bg-[#0a0a0a] px-5 py-4">
              <div className="flex items-center justify-between mb-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25">
                  {`// ${kpi.label}`}
                </p>
                <Icon size={15} className={kpi.color} />
              </div>
              <p className={`font-mono text-xl ${kpi.color}`}>{kpi.value}</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-3 flex-wrap">
        <div className="w-full md:w-64">
          <Input
            placeholder="Filtrar por código do cupom..."
            value={couponQuery}
            onChange={(e) => setCouponQuery(e.target.value)}
            prefix={<Search size={14} />}
            suffix={
              couponQuery ? (
                <button
                  type="button"
                  onClick={() => setCouponQuery("")}
                  className="pr-3 text-white/25 hover:text-white/60"
                >
                  <X size={14} />
                </button>
              ) : null
            }
          />
        </div>

        <span className="font-mono text-[11px] uppercase tracking-widest text-white/25">
          {"// Período:"}
        </span>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="px-3 py-2 bg-[#050505] border border-white/8 focus:border-brand-pink/30 font-mono text-[12px] text-white/60 outline-none"
        />
        <span className="font-mono text-[11px] text-white/20">{"// até"}</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="px-3 py-2 bg-[#050505] border border-white/8 focus:border-brand-pink/30 font-mono text-[12px] text-white/60 outline-none"
        />
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setCouponQuery("");
              setDateFrom("");
              setDateTo("");
            }}
            className="font-mono text-[11px] uppercase tracking-widest text-white/35 hover:text-white/70 border border-white/10 px-3 py-2"
          >
            {"// Limpar"}
          </button>
        )}
      </div>

      {stats.length === 0 ? (
        <AsciiEmpty message="Nenhum uso de cupom" description="Sem dados nos filtros atuais" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {stats.map((stat, i) => (
              <CouponUsageCard
                key={stat.coupon_id}
                stat={stat}
                rank={i}
                maxDiscount={maxDiscount}
              />
            ))}
          </div>

          <div className="space-y-3 pt-2">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/40">
              {`// Histórico de Resgates (${filtered.length})`}
            </h2>
            <div className="border border-white/8 overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-[#0a0a0a] border-b border-white/8">
                    {["DATA", "CUPOM", "CLIENTE", "DESCONTO", "PEDIDO"].map((label) => (
                      <th
                        key={label}
                        className="px-4 py-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/30 font-normal text-left whitespace-nowrap"
                      >
                        {`// ${label}`}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((usage) => (
                    <tr
                      key={usage.id}
                      className="border-b border-white/5 bg-[#0a0a0a] hover:bg-brand-pink/4 transition-colors"
                    >
                      <td className="px-4 py-3 font-mono text-[12px] text-white/40 whitespace-nowrap">
                        {usage.created_at ? fmtDate(usage.created_at) : "—"}
                      </td>
                      <td className="px-4 py-3 font-mono text-[12px] font-bold text-white/80 tracking-widest uppercase">
                        {usage.coupon_code}
                      </td>
                      <td className="px-4 py-3 font-mono text-[12px] text-white/45">
                        {usage.user_email ?? "—"}
                      </td>
                      <td className="px-4 py-3 font-mono text-[12px] text-brand-pink whitespace-nowrap">
                        {formatCouponBRL(usage.discount_amount_cents)}
                      </td>
                      <td className="px-4 py-3 font-mono text-[12px] whitespace-nowrap">
                        {usage.order_id ? (
                          <Link
                            href={`/admin/orders/${usage.order_id}`}
                            className="inline-flex items-center gap-1.5 text-brand-pink/75 hover:text-brand-pink transition-colors underline-offset-4 hover:underline"
                          >
                            {`#${usage.order_id.slice(0, 8)}`}
                            <ExternalLink size={12} />
                          </Link>
                        ) : (
                          <span className="text-white/25">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
