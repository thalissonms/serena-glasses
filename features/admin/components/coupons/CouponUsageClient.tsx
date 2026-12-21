/**
 * Component: CouponUsageClient — dashboard analítico do histórico de uso de cupons.
 */
"use client";

import { useMemo, useState } from "react";
import { Percent, Tag, TrendingDown, Users } from "lucide-react";
import {
  CouponUsageCard,
  formatCouponBRL,
  type CouponStat,
} from "@features/admin/components/coupons/CouponUsageCard";
import { AsciiEmpty } from "@features/admin/components/motifs/AsciiEmpty";
import { DevBadge } from "@features/admin/components/motifs/DevBadge";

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
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const filtered = useMemo(
    () =>
      usages.filter((u) => {
        if (dateFrom && u.created_at < dateFrom) return false;
        if (dateTo && u.created_at > `${dateTo}T23:59:59`) return false;
        return true;
      }),
    [usages, dateFrom, dateTo],
  );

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

  const maxDiscount = stats[0]?.total_discount_cents ?? 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <DevBadge />
        <div className="flex items-center gap-3">
          <Tag size={18} className="text-brand-pink" />
          <h1 className="font-poppins font-black text-2xl text-white tracking-wide">Uso de Cupons</h1>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/25">
          {"// Top 10 cupons por desconto total"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {[
          { label: "Total de Usos", value: totals.totalUses, color: "text-white/60", icon: Tag },
          { label: "Desconto Total", value: formatCouponBRL(totals.totalDiscount), color: "text-brand-pink", icon: TrendingDown },
          { label: "Cupons Únicos", value: totals.uniqueCoupons, color: "text-brand-pink", icon: Percent },
          { label: "Clientes Únicos", value: totals.uniqueEmails, color: "text-[#FFD700]", icon: Users },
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

      <div className="flex items-center gap-3 flex-wrap">
        <span className="font-mono text-[11px] uppercase tracking-widest text-white/25">
          {"// Período:"}
        </span>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="px-3 py-2 bg-[#050505] border border-white/8 focus:border-brand-pink/30 font-mono text-[12px] text-white/40 outline-none"
        />
        <span className="font-mono text-[11px] text-white/20">{"// até"}</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="px-3 py-2 bg-[#050505] border border-white/8 focus:border-brand-pink/30 font-mono text-[12px] text-white/40 outline-none"
        />
        {(dateFrom || dateTo) && (
          <button
            type="button"
            onClick={() => {
              setDateFrom("");
              setDateTo("");
            }}
            className="font-mono text-[11px] uppercase tracking-widest text-white/25 hover:text-white/50 border border-white/8 px-3 py-2"
          >
            {"// Limpar"}
          </button>
        )}
      </div>

      {stats.length === 0 ? (
        <AsciiEmpty message="Nenhum uso de cupom" description="Sem dados no período selecionado" />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {stats.map((stat, i) => (
            <CouponUsageCard key={stat.coupon_id} stat={stat} rank={i} maxDiscount={maxDiscount} />
          ))}
        </div>
      )}
    </div>
  );
}
