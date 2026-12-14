/**
 * Const: shippingZones — dados demonstrativos de zonas de frete regionais para o scaffold admin.
 */
export interface ShippingZoneMock {
  id: string;
  name: string;
  region: string;
  states: string[];
  carriers: string[];
  avg_days: string;
  avg_price: string;
  orders_pct: number;
  status: string;
}

export const SHIPPING_ZONES_MOCK: ShippingZoneMock[] = [
  { id: "zone-sp-capital", name: "São Paulo Capital", region: "SP", states: ["SP (capital)"], carriers: ["Correios PAC", "Correios SEDEX", "Jadlog"], avg_days: "2–4", avg_price: "R$ 18,90", orders_pct: 34, status: "active" },
  { id: "zone-sudeste", name: "Sudeste", region: "Sudeste", states: ["SP (interior)", "RJ", "MG", "ES"], carriers: ["Correios PAC", "Correios SEDEX"], avg_days: "4–7", avg_price: "R$ 22,50", orders_pct: 28, status: "active" },
  { id: "zone-sul", name: "Sul", region: "Sul", states: ["RS", "SC", "PR"], carriers: ["Correios PAC", "Correios SEDEX"], avg_days: "5–9", avg_price: "R$ 24,90", orders_pct: 16, status: "active" },
  { id: "zone-nordeste", name: "Nordeste", region: "Nordeste", states: ["BA", "CE", "PE", "MA", "outros"], carriers: ["Correios PAC"], avg_days: "7–14", avg_price: "R$ 28,90", orders_pct: 12, status: "active" },
  { id: "zone-norte-co", name: "Norte & Centro-Oeste", region: "N/CO", states: ["AM", "PA", "MT", "GO", "DF", "outros"], carriers: ["Correios PAC"], avg_days: "10–20", avg_price: "R$ 34,90", orders_pct: 10, status: "limited" },
];

export const SHIPPING_ZONE_REGIONS = ["all", ...Array.from(new Set(SHIPPING_ZONES_MOCK.map((z) => z.region)))];
