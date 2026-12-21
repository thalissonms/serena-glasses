/**
 * Endpoint `POST /api/checkout` — valida payload e delega criação de pedido ou retry de pagamento.
 */
import { NextRequest, NextResponse } from "next/server";
import { checkoutCreateSchema } from "@features/checkout/schemas/checkoutCreate.schema";
import { handleCheckoutRetry } from "@features/checkout/services/checkoutRetry.service";
import { handleCreateOrder } from "@features/checkout/services/createOrder.service";

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = checkoutCreateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dados inválidos", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  if (parsed.data.orderId) {
    return handleCheckoutRetry(parsed.data.orderId, parsed.data);
  }

  return handleCreateOrder(parsed.data);
}
