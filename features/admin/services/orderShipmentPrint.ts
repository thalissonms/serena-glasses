/**
 * Helpers de montagem de payload e polling para etiquetas do Melhor Envio.
 */
import type {
  OrderShipmentItemRow,
  OrderShipmentOrderRow,
} from "@features/admin/types/order/orderShipment.types";
import { meRequest } from "@shared/lib/melhor-envio/client";
import { getStorePackage } from "@shared/lib/melhor-envio/env";
import type { MeCartCreateRequest } from "@shared/lib/melhor-envio/types";

export type { OrderShipmentItemRow, OrderShipmentOrderRow };

export const REQUIRED_STORE_VARS = [
  "STORE_NAME", "STORE_PHONE", "STORE_EMAIL", "STORE_DOCUMENT",
  "STORE_STREET", "STORE_NUMBER", "STORE_DISTRICT", "STORE_CITY", "STORE_CEP",
] as const;

function getEnv(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing env var: ${key}`);
  return val;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function buildMeCartRequest(
  order: OrderShipmentOrderRow,
  items: OrderShipmentItemRow[],
  itemWeightG: number,
): MeCartCreateRequest {
  const pkg = getStorePackage();
  const storeDoc = getEnv("STORE_DOCUMENT").replace(/\D/g, "");
  const isCnpj = storeDoc.length === 14;

  return {
    service: order.shipping_service_id!,
    from: {
      name: getEnv("STORE_NAME"),
      phone: getEnv("STORE_PHONE"),
      email: getEnv("STORE_EMAIL"),
      ...(isCnpj ? { company_document: storeDoc } : { document: storeDoc }),
      address: getEnv("STORE_STREET"),
      number: getEnv("STORE_NUMBER"),
      complement: process.env.STORE_COMPLEMENT ?? "",
      district: getEnv("STORE_DISTRICT"),
      city: getEnv("STORE_CITY"),
      country_id: "BR",
      postal_code: getEnv("STORE_CEP").replace(/\D/g, ""),
    },
    to: {
      name: order.full_name,
      phone: order.phone ?? "",
      email: order.email,
      document: order.cpf.replace(/\D/g, ""),
      address: order.street,
      number: order.street_number,
      complement: order.complement ?? "",
      district: order.neighborhood,
      city: order.city,
      state_abbr: order.state,
      country_id: "BR",
      postal_code: order.cep.replace(/\D/g, ""),
      is_residential: true,
    },
    products: items.map((item) => ({
      name: item.product_name,
      quantity: item.quantity,
      unitary_value: item.price / 100,
    })),
    volumes: [{ height: pkg.heightCm, width: pkg.widthCm, length: pkg.lengthCm, weight: (itemWeightG + pkg.weightG) / 1000 }],
    options: { insurance_value: order.total / 100, receipt: false, own_hand: false, reverse: false, non_commercial: true },
    platform: "Serena Glasses",
  };
}

export function extractUrlFromPrintRes(
  printRes: Record<string, unknown>,
  meOrderId: string,
): string | null {
  const byId = printRes[meOrderId];
  if (typeof byId === "string" && byId.startsWith("http")) return byId;
  const anyUrl = Object.values(printRes).find((v) => typeof v === "string" && v.startsWith("http"));
  return typeof anyUrl === "string" ? anyUrl : null;
}

export async function pollShipmentLabelUrl(meOrderId: string): Promise<string | null> {
  const delays = [2000, 3000, 4000, 5000, 6000];
  for (const delay of delays) {
    await sleep(delay);
    const printRes = await meRequest<Record<string, unknown>>("POST", "/api/v2/me/shipment/print", {
      mode: "private",
      orders: [meOrderId],
    });
    const url = extractUrlFromPrintRes(printRes, meOrderId);
    if (url) return url;
  }
  return null;
}
