/**
 * Cron `/api/cron/retry-failed-payments` — reabre pedidos `payment_failed` com estoque disponível e envia aviso.
 * Autenticado estritamente via `verifyCronRequest`.
 */
import { NextRequest, NextResponse } from "next/server";
import { checkStockAvailability } from "@features/checkout/services/stockAvailability.service";
import { sendOrderPaymentRetryEmail } from "@features/emails/services/sendOrderEmail.service";
import { verifyCronRequest } from "@shared/lib/auth/cron";
import { getSupabaseServer } from "@shared/lib/supabase/server";

const BATCH_SIZE = 100;
const RETRY_DELAY_MS = 2 * 60 * 60 * 1000;
const RETRY_WINDOW_MS = 2 * 24 * 60 * 60 * 1000;

export async function GET(request: NextRequest) {
  const denied = verifyCronRequest(request);
  if (denied) return denied;

  const threshold = new Date(Date.now() - RETRY_DELAY_MS).toISOString();
  const { data: failed, error } = await getSupabaseServer()
    .from("orders")
    .select("id, order_number, email, full_name")
    .eq("status", "payment_failed")
    .lt("created_at", threshold)
    .limit(BATCH_SIZE);

  if (error) {
    console.error("[cron/retry-failed-payments] fetch error:", error.message);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }

  if (!failed || failed.length === 0) {
    return NextResponse.json({ retried: 0 });
  }

  const { data: allItems, error: itemsErr } = await getSupabaseServer()
    .from("order_items")
    .select("order_id, variant_id, quantity, product_name")
    .in("order_id", failed.map((o) => o.id));

  if (itemsErr) {
    console.error("[cron/retry-failed-payments] items fetch error:", itemsErr.message);
    return NextResponse.json({ error: "DB error" }, { status: 500 });
  }

  const itemsByOrder = new Map<string, { variantId: string; quantity: number; productName: string }[]>();
  for (const row of allItems ?? []) {
    if (!row.variant_id) continue;
    const list = itemsByOrder.get(row.order_id) ?? [];
    list.push({
      variantId: row.variant_id,
      quantity: row.quantity,
      productName: row.product_name,
    });
    itemsByOrder.set(row.order_id, list);
  }

  const stockChecks = await Promise.all(
    failed.map(async (order) => {
      const orderItems = itemsByOrder.get(order.id);
      if (!orderItems || orderItems.length === 0) return null;
      const shortages = await checkStockAvailability(orderItems);
      return shortages.length === 0 ? order : null;
    }),
  );
  const eligible = stockChecks.filter((o): o is NonNullable<typeof o> => o !== null);

  if (eligible.length === 0) {
    return NextResponse.json({ retried: 0 });
  }

  const newExpiresAt = new Date(Date.now() + RETRY_WINDOW_MS).toISOString();
  const now = new Date().toISOString();

  const { error: updateError } = await getSupabaseServer()
    .from("orders")
    .update({
      status: "pending",
      payment_error: null,
      mp_payment_id: null,
      expires_at: newExpiresAt,
      updated_at: now,
    })
    .in("id", eligible.map((o) => o.id));

  if (updateError) {
    console.error("[cron/retry-failed-payments] update error:", updateError.message);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }

  await Promise.allSettled(
    eligible.map((order) => {
      const [first] = order.full_name.split(" ");
      return sendOrderPaymentRetryEmail({ orderNumber: order.order_number, name: first, email: order.email });
    }),
  );

  return NextResponse.json({ retried: eligible.length });
}
