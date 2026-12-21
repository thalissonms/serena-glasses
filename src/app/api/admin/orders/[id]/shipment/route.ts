/**
 * Endpoints `POST`/`GET`/`DELETE /api/admin/orders/[id]/shipment` — geração e cancelamento de etiqueta ME.
 */
import { NextResponse } from "next/server";
import {
  cancelOrderShipment,
  createOrderShipment,
  getOrderShipmentLabel,
} from "@features/admin/services/orderShipment.service";
import { withAdmin } from "@shared/lib/auth/withAdmin";
import { dbIdSchema } from "@shared/schemas/primitives.schema";

export const maxDuration = 60;

export const POST = withAdmin<{ id: string }>(async (_req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }
  return createOrderShipment(id);
});

export const GET = withAdmin<{ id: string }>(async (_req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }
  return getOrderShipmentLabel(id);
});

export const DELETE = withAdmin<{ id: string }>(async (_req, { params }) => {
  const { id } = await params;
  if (!dbIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }
  return cancelOrderShipment(id);
});
