/**
 * Component: ShippingZonesClient — visualização scaffold de zonas de frete regionais no admin.
 */
"use client";

import { useState } from "react";
import { Clock, DollarSign, MapPin, Truck } from "lucide-react";
import { ShippingZoneCard } from "@features/admin/components/shipping-zones/ShippingZoneCard";
import {
  SHIPPING_ZONE_REGIONS,
  SHIPPING_ZONES_MOCK,
} from "@features/admin/consts/shippingZones.const";

export function ShippingZonesClient() {
  const [region, setRegion] = useState("all");
  const visible = region === "all" ? SHIPPING_ZONES_MOCK : SHIPPING_ZONES_MOCK.filter((z) => z.region === region);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-brand-pink/20 bg-brand-pink/4 mb-1 self-start">
          <span className="w-1.5 h-1.5 rounded-none bg-brand-pink animate-neon-pulse" aria-hidden="true" />
          <span
            className="font-mono text-[10px] uppercase tracking-[0.3em] font-bold"
            style={{ background: "linear-gradient(90deg, var(--brand-pink), #7FD8FF, #FFD700)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}
          >
            Atualmente frete via Melhor Envio — serviço único
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Truck size={18} className="text-brand-pink" />
          <h1 className="font-shrikhand text-2xl text-white tracking-wide">Zonas de Frete</h1>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/25">
          {"// Cobertura nacional via Melhor Envio · zonas abaixo são demonstrativas"}
        </p>
      </div>

      <div className="border border-brand-pink/15 bg-brand-pink/4 p-4 flex items-start gap-3">
        <Truck size={17} className="text-brand-pink/50 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-mono text-[12px] text-brand-pink/60 uppercase tracking-wider">Melhor Envio — Cálculo em tempo real no checkout</p>
          <p className="font-mono text-[11px] text-white/30 leading-relaxed max-w-xl">
            O frete é calculado via API Melhor Envio no checkout. Configurações avançadas por zona (frete grátis regional, tabelas customizadas) requerem a criação da tabela{" "}
            <span className="text-brand-pink/50">shipping_zones</span>.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { label: "Regiões Cobertas", value: "5", icon: MapPin },
          { label: "Prazo Médio", value: "≈ 6 dias", icon: Clock },
          { label: "Frete Médio", value: "R$ 26,00", icon: DollarSign },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="border border-brand-pink/30 bg-[#050505] px-5 py-4 shadow-[inset_0_0_15px_rgba(255,0,182,0.05)]">
            <div className="flex items-center gap-2 mb-2">
              <Icon size={15} className="text-white/20" />
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/25">{`// ${label}`}</p>
            </div>
            <p className="font-mono text-xl text-white/50">{value}</p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <select
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="appearance-none pl-3 pr-8 py-2 bg-[#050505] border border-white/8 focus:border-brand-pink/40 font-mono text-[13px] text-white/40 outline-none transition-colors cursor-pointer"
        >
          {SHIPPING_ZONE_REGIONS.map((r) => (
            <option key={r} value={r}>{r === "all" ? "Todas as regiões" : r}</option>
          ))}
        </select>
        <span className="font-mono text-[11px] text-white/20 ml-auto">
          {visible.length} zona{visible.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {visible.map((zone) => <ShippingZoneCard key={zone.id} zone={zone} />)}
      </div>

      <p className="font-mono text-[10px] text-white/12 text-center uppercase tracking-[0.3em]">
        {"// Dados demonstrativos · zonas reais requerem tabela shipping_zones"}
      </p>
    </div>
  );
}
