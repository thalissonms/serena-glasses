/**
 * Component: CouponUsageCard — card individual de ranking de uso e clientes de um cupom.
 */
"use client";

import { useState } from "react";
import { ChevronDown, Users } from "lucide-react";

export interface CouponStat {
  coupon_id: string;
  coupon_code: string;
  discount_type: string;
  total_uses: number;
  total_discount_cents: number;
  top_emails: string[];
}

export function formatCouponBRL(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function DiscountTypeBadge({ type }: { type: string }) {
  const map: Record<string, { label: string; color: string }> = {
    percentage: { label: "%", color: "text-brand-pink border-brand-pink/30 bg-brand-pink/8" },
    fixed: { label: "R$", color: "text-[#FFD700] border-[#FFD700]/30 bg-[#FFD700]/8" },
    fixed_amount: { label: "R$", color: "text-[#FFD700] border-[#FFD700]/30 bg-[#FFD700]/8" },
    free_shipping: { label: "FRETE", color: "text-emerald-400 border-emerald-400/30 bg-emerald-400/8" },
  };
  const meta = map[type] ?? { label: type, color: "text-white/40 border-white/10 bg-white/5" };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest border ${meta.color}`}>
      {meta.label}
    </span>
  );
}

const NEON_PALETTE = [
  { border: "border-brand-pink/25", glow: "shadow-[0_0_20px_rgba(255,0,182,0.06)]", accent: "text-brand-pink", bar: "var(--brand-pink)" },
  { border: "border-brand-pink/25", glow: "shadow-[0_0_20px_rgba(255,0,182,0.06)]", accent: "text-brand-pink", bar: "var(--brand-pink)" },
  { border: "border-[#FFD700]/25", glow: "shadow-[0_0_20px_rgba(255,215,0,0.06)]", accent: "text-[#FFD700]", bar: "#FFD700" },
  { border: "border-white/10", glow: "", accent: "text-white/40", bar: "rgba(255,255,255,0.15)" },
];

export function CouponUsageCard({
  stat,
  rank,
  maxDiscount,
}: {
  stat: CouponStat;
  rank: number;
  maxDiscount: number;
}) {
  const [showEmails, setShowEmails] = useState(false);
  const palette = NEON_PALETTE[Math.min(rank, 3)];
  const barPct = maxDiscount > 0 ? (stat.total_discount_cents / maxDiscount) * 100 : 0;

  return (
    <div
      className={`border ${palette.border} bg-[#0a0a0a] ${palette.glow} shadow-[inset_1px_1px_0_rgba(255,255,255,0.03)] flex flex-col gap-3 p-5`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className={`font-mono text-2xl font-bold ${palette.accent} leading-none`}>
            {String(rank + 1).padStart(2, "0")}
          </span>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[15px] font-bold text-white/80 tracking-widest uppercase">
              {stat.coupon_code}
            </span>
            <DiscountTypeBadge type={stat.discount_type} />
          </div>
        </div>
        <div className="text-right">
          <p className={`font-mono text-lg font-bold ${palette.accent}`}>
            {formatCouponBRL(stat.total_discount_cents)}
          </p>
          <p className="font-mono text-[10px] text-white/25 uppercase tracking-widest">
            {"// descontado"}
          </p>
        </div>
      </div>

      <div className="w-full h-1 bg-white/5">
        <div
          className="h-full transition-all"
          style={{ width: `${barPct}%`, background: palette.bar }}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="border border-white/5 bg-[#050505] px-3 py-2">
          <p className="font-mono text-[10px] text-white/20 uppercase tracking-widest mb-0.5">
            {"// Usos"}
          </p>
          <p className={`font-mono text-lg ${palette.accent}`}>{stat.total_uses}</p>
        </div>
        <div className="border border-white/5 bg-[#050505] px-3 py-2">
          <p className="font-mono text-[10px] text-white/20 uppercase tracking-widest mb-0.5">
            {"// Ticket Médio"}
          </p>
          <p className="font-mono text-[15px] text-white/50">
            {stat.total_uses > 0
              ? formatCouponBRL(Math.round(stat.total_discount_cents / stat.total_uses))
              : "—"}
          </p>
        </div>
      </div>

      {stat.top_emails.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowEmails((v) => !v)}
            className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-white/25 hover:text-white/50"
          >
            <Users size={12} />
            {stat.top_emails.length} cliente{stat.top_emails.length !== 1 ? "s" : ""}
            <ChevronDown size={12} className={`transition-transform ${showEmails ? "rotate-180" : ""}`} />
          </button>
          {showEmails && (
            <ul className="mt-2 flex flex-col gap-0.5">
              {stat.top_emails.slice(0, 5).map((email) => (
                <li key={email} className="font-mono text-[11px] text-white/30 truncate pl-3 border-l border-white/8">
                  {`// ${email}`}
                </li>
              ))}
              {stat.top_emails.length > 5 && (
                <li className="font-mono text-[10px] text-white/20 pl-3">
                  {`// +${stat.top_emails.length - 5} outros`}
                </li>
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
