/**
 * Const: auditMock — dados demonstrativos e estilos para a visualização scaffold de log de auditoria.
 */
export const MOCK_AUDIT_LOGS = [
  {
    id: "aud-0001",
    timestamp: "2026-05-18T15:42:00Z",
    admin_email: "admin@serenaglasses.com",
    action: "UPDATE",
    target_type: "order",
    target_id: "ord-8821",
    diff: JSON.stringify(
      { status: { from: "processing", to: "shipped" }, tracking_code: { from: null, to: "BR12345678901" } },
      null,
      2,
    ),
  },
  {
    id: "aud-0002",
    timestamp: "2026-05-18T14:10:00Z",
    admin_email: "admin@serenaglasses.com",
    action: "CREATE",
    target_type: "coupon",
    target_id: "SUMMER20",
    diff: JSON.stringify({ code: "SUMMER20", discount_pct: 20, active: true }, null, 2),
  },
  {
    id: "aud-0003",
    timestamp: "2026-05-18T12:05:00Z",
    admin_email: "admin@serenaglasses.com",
    action: "DELETE",
    target_type: "banner",
    target_id: "ban-0019",
    diff: JSON.stringify({ id: "ban-0019", title_pt: "Banner Verão" }, null, 2),
  },
  {
    id: "aud-0004",
    timestamp: "2026-05-17T18:33:00Z",
    admin_email: "admin@serenaglasses.com",
    action: "UPDATE",
    target_type: "product",
    target_id: "OCL-0042",
    diff: JSON.stringify({ price: { from: 18900, to: 21900 }, active: { from: false, to: true } }, null, 2),
  },
  {
    id: "aud-0005",
    timestamp: "2026-05-17T09:15:00Z",
    admin_email: "admin@serenaglasses.com",
    action: "REFUND",
    target_type: "order",
    target_id: "ord-8790",
    diff: JSON.stringify({ refund_amount: 18900, reason: "Produto com defeito", mp_refund_id: "ref_981234" }, null, 2),
  },
];

export const AUDIT_ACTION_STYLE: Record<string, string> = {
  UPDATE: "border-brand-pink/30 text-brand-pink bg-brand-pink/5",
  CREATE: "border-green-500/30 text-green-400 bg-green-500/5",
  DELETE: "border-brand-pink/30 text-brand-pink bg-brand-pink/5",
  REFUND: "border-[#FFD700]/30 text-[#FFD700] bg-[#FFD700]/5",
};
