/**
 * Route: POST /api/admin/orders/[id]/retry — reabre pedido `payment_failed` para `pending`.
 *
 * Valida UUID, erro/existência de order_items e disponibilidade de estoque antes de reabrir.
 *
 * Usado em: admin/orders/[id].
 */
import { NextResponse } from "next/server";
import { checkStockAvailability } from "@features/checkout/services/stockAvailability.service";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

export const POST = withAdmin<{ id: string }>(async (_req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }

  const { data: order, error: fetchErr } = await getSupabaseServer()
    .from("orders")
    .select("status")
    .eq("id", id)
    .maybeSingle();

  if (fetchErr) return NextResponse.json({ error: fetchErr.message }, { status: 500 });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.status !== "payment_failed") {
    return NextResponse.json({ error: "Only payment_failed orders can be retried" }, { status: 409 });
  }

  const { data: orderItems, error: itemsErr } = await getSupabaseServer()
    .from("order_items")
    .select("variant_id, quantity, product_name")
    .eq("order_id", id);

  if (itemsErr) return NextResponse.json({ error: itemsErr.message }, { status: 500 });

  const checkItems = (orderItems ?? [])
    .filter((i): i is typeof i & { variant_id: string } => Boolean(i.variant_id))
    .map((i) => ({
      variantId: i.variant_id,
      quantity: i.quantity,
      productName: i.product_name,
    }));

  if (checkItems.length === 0) {
    return NextResponse.json({ error: "Pedido sem itens válidos para reabertura" }, { status: 422 });
  }

  const shortages = await checkStockAvailability(checkItems);
  if (shortages.length > 0) {
    return NextResponse.json(
      { error: "Estoque insuficiente para reabrir pedido", shortages },
      { status: 409 },
    );
  }

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const { error } = await getSupabaseServer()
    .from("orders")
    .update({
      status: "pending",
      payment_error: null,
      mp_payment_id: null,
      expires_at: expiresAt,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
});
