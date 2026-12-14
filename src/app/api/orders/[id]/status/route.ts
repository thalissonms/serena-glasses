/**
 * Route: GET /api/orders/[id]/status — consulta leve de status de pagamento de pedido.
 *
 * Valida o parâmetro UUID com dbIdSchema compartilhado antes da consulta.
 *
 * Usado em: Checkout PixPaymentScreen, BoletoPaymentScreen polling.
 */
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@shared/lib/supabase/server";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }

  const { data, error } = await getSupabaseServer()
    .from("orders")
    .select("status")
    .eq("id", id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ status: data.status });
}
