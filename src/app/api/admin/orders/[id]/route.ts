/**
 * Endpoint `PATCH /api/admin/orders/[id]` — atualiza status/rastreio do pedido no painel admin.
 * Persiste no banco antes de enviar e-mails e sincroniza timestamps (`shipped_at`, `delivered_at`, `cancelled_at`).
 */
import { NextResponse } from "next/server";
import {
  sendOrderCancelledEmail,
  sendOrderDeliveredEmail,
  sendOrderShippedEmail,
} from "@features/emails/services/sendOrderEmail.service";
import { generateAndSendReviewRequests } from "@features/emails/services/sendReviewRequestEmail.service";
import { adminOrderPatchSchema } from "@features/orders/schemas/order.schema";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import type { TablesUpdate } from "@shared/lib/supabase/database.types";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

export const PATCH = withAdmin<{ id: string }>(async (req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = adminOrderPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { status, tracking_code, tracking_carrier } = parsed.data;

  const supabase = getSupabaseServer();
  const { data: currentOrder, error: currentErr } = await supabase
    .from("orders")
    .select("id, order_number, full_name, email, tracking_code, tracking_carrier, delivery_email_sent_at")
    .eq("id", id)
    .maybeSingle();

  if (currentErr) return NextResponse.json({ error: currentErr.message }, { status: 500 });
  if (!currentOrder) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const now = new Date().toISOString();
  const updateFields: TablesUpdate<"orders"> = {};

  if (status) {
    updateFields.status = status;
    updateFields.updated_at = now;
    if (status === "shipped") updateFields.shipped_at = now;
    if (status === "delivered") {
      updateFields.delivered_at = now;
      if (!currentOrder.delivery_email_sent_at) {
        updateFields.delivery_email_sent_at = now;
      }
    }
    if (status === "cancelled") updateFields.cancelled_at = now;
  }
  if (tracking_code !== undefined) updateFields.tracking_code = tracking_code;
  if (tracking_carrier !== undefined) updateFields.tracking_carrier = tracking_carrier;

  const { error } = await supabase.from("orders").update(updateFields).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const firstName = currentOrder.full_name.split(" ")[0];

  if (status === "shipped") {
    await sendOrderShippedEmail({
      orderNumber: currentOrder.order_number,
      name: firstName,
      email: currentOrder.email,
      trackingCode: tracking_code ?? currentOrder.tracking_code ?? undefined,
      carrier: tracking_carrier ?? currentOrder.tracking_carrier ?? undefined,
    }).catch((err) => console.error("[admin/orders] shipped email error:", err));
  } else if (status === "delivered") {
    if (!currentOrder.delivery_email_sent_at) {
      await sendOrderDeliveredEmail({
        orderNumber: currentOrder.order_number,
        name: firstName,
        email: currentOrder.email,
      }).catch((err) => console.error("[admin/orders] delivered email error:", err));
    }
    await generateAndSendReviewRequests(id)
      .catch((err) => console.error("[admin/orders] review request error:", err));
  } else if (status === "cancelled") {
    await sendOrderCancelledEmail({
      orderNumber: currentOrder.order_number,
      name: firstName,
      email: currentOrder.email,
    }).catch((err) => console.error("[admin/orders] cancelled email error:", err));
  }

  return NextResponse.json({ ok: true });
});
