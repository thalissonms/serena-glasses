/**
 * Endpoint `POST /api/admin/orders/[id]/refund` — estorna pagamento no MP e cancela etiqueta ME pendente.
 */
import { NextResponse } from "next/server";
import { sendOrderCancelledEmail } from "@features/emails/services/sendOrderEmail.service";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { meRequest } from "@shared/lib/melhor-envio/client";
import { getMpRefund } from "@shared/lib/mercadopago/server";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

interface RefundOrderRow {
  id: string;
  order_number: string;
  status: string;
  mp_payment_id: string | null;
  full_name: string;
  email: string;
  me_order_id: string | null;
  me_status: string | null;
}

export const POST = withAdmin<{ id: string }>(async (_req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }

  const { data: order, error: fetchError } = await getSupabaseServer()
    .from("orders")
    .select("id, order_number, status, mp_payment_id, full_name, email, me_order_id, me_status")
    .eq("id", id)
    .single();

  if (fetchError || !order) {
    return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
  }

  const o = order as RefundOrderRow;

  if (o.status === "refunded") {
    return NextResponse.json({ error: "Pedido já foi reembolsado" }, { status: 409 });
  }
  if (!["paid", "processing", "shipped"].includes(o.status)) {
    return NextResponse.json(
      { error: "Reembolso disponível apenas para pedidos pagos, em processamento ou enviados" },
      { status: 422 },
    );
  }

  if (!o.mp_payment_id) {
    return NextResponse.json({ error: "ID de pagamento MP não encontrado neste pedido" }, { status: 422 });
  }

  if (o.me_order_id && o.me_status === "generated") {
    try {
      await meRequest("POST", "/api/v2/me/shipment/cancel", { orders: [o.me_order_id] });
      await getSupabaseServer()
        .from("orders")
        .update({ me_order_id: null, me_label_url: null, me_status: "canceled" })
        .eq("id", id);
    } catch (err: unknown) {
      console.error("[admin/refund] ME cancel error (non-fatal):", err instanceof Error ? err.message : String(err));
    }
  }

  try {
    await getMpRefund().create({ payment_id: Number(o.mp_payment_id), requestOptions: {} });
  } catch (err: unknown) {
    const msg =
      err instanceof Error
        ? err.message
        : typeof err === "object" && err !== null && "message" in err
          ? String((err as { message: unknown }).message)
          : String(err);
    console.error("[admin/refund] MP refund error:", msg);
    return NextResponse.json({ error: `Erro ao processar reembolso: ${msg}` }, { status: 502 });
  }

  const now = new Date().toISOString();
  const { error: updateError } = await getSupabaseServer()
    .from("orders")
    .update({ status: "refunded", cancelled_at: now, cancel_reason: "refunded", updated_at: now })
    .eq("id", id);

  if (updateError) {
    return NextResponse.json(
      { error: "Reembolso processado mas falha ao atualizar pedido" },
      { status: 500 },
    );
  }

  await sendOrderCancelledEmail({
    orderNumber: o.order_number,
    name: o.full_name.split(" ")[0],
    email: o.email,
  }).catch((err) => console.error("[admin/refund] email error:", err));

  return NextResponse.json({ ok: true });
});
