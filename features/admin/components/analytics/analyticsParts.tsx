/**
 * Components & mock const: analyticsParts — barra de receita diária e dados mock do dashboard analytics.
 */
"use client";

export interface DayRevenue {
  day: string;
  revenue: number;
  orders_count: number;
}

export function formatAnalyticsBRL(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function fmtDay(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

export const MOCK_TOP_PRODUCTS = [
  { name: "Óculos Solar Oversized", sku: "SUN-0001", revenue: 1248000, qty: 48 },
  { name: "Armação Vintage Round", sku: "OPT-0012", revenue: 956000, qty: 37 },
  { name: "Clip-On Polarizado", sku: "SUN-0034", revenue: 847500, qty: 45 },
  { name: "Óculos Gatinho Retrô", sku: "SUN-0007", revenue: 720000, qty: 30 },
  { name: "Armação Hexagonal", sku: "OPT-0029", revenue: 612000, qty: 24 },
  { name: "Óculos Esportivo UV400", sku: "SUN-0056", revenue: 540000, qty: 36 },
  { name: "Armação Aviador Slim", sku: "OPT-0018", revenue: 432000, qty: 18 },
  { name: "Óculos Cat-Eye Neon", sku: "SUN-0041", revenue: 360000, qty: 15 },
  { name: "Armação Redonda Metal", sku: "OPT-0033", revenue: 288000, qty: 12 },
  { name: "Óculos Quadrado Flat", sku: "SUN-0022", revenue: 240000, qty: 10 },
];

export function RevenueBar({
  day,
  revenue,
  maxRevenue,
}: {
  day: DayRevenue;
  revenue: number;
  maxRevenue: number;
}) {
  const pct = maxRevenue > 0 ? (revenue / maxRevenue) * 100 : 0;
  const isEmpty = revenue === 0;

  return (
    <div className="flex flex-col items-center gap-1 group flex-1 min-w-0">
      <div className="relative w-full flex items-end" style={{ height: "80px" }}>
        <div
          className="w-full transition-all"
          style={{
            height: isEmpty ? "2px" : `${Math.max(pct, 2)}%`,
            background: isEmpty
              ? "rgba(255,255,255,0.05)"
              : pct > 80
                ? "linear-gradient(to top, var(--brand-pink), #FF6BD6)"
                : pct > 40
                  ? "linear-gradient(to top, var(--brand-pink), #7FD8FF)"
                  : "linear-gradient(to top, #FFD700, #FFE87A)",
            boxShadow: isEmpty
              ? "none"
              : pct > 80
                ? "0 0 8px rgba(255,0,182,0.4)"
                : pct > 40
                  ? "0 0 8px rgba(255,0,182,0.3)"
                  : "0 0 6px rgba(255,215,0,0.25)",
          }}
        />
        {!isEmpty && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-1.5 py-0.5 bg-[#0a0a0a] border border-white/10 font-mono text-[9px] text-white/60 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
            {formatAnalyticsBRL(revenue)}
            <br />
            {day.orders_count} ped.
          </div>
        )}
      </div>
      <span className="font-mono text-[9px] text-white/20 rotate-45 origin-left translate-x-2">
        {fmtDay(day.day)}
      </span>
    </div>
  );
}
