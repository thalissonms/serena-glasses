/**
 * Endpoint `GET /api/admin/orders/export` — exporta pedidos filtrados em CSV UTF-8 seguro.
 *
 * Aplica os mesmos filtros server-side da listagem, BOM UTF-8, escape RFC 4180 e neutralização de fórmulas.
 *
 * Usado em: features/admin/components/orders/OrdersListClient.tsx.
 */
import { NextResponse } from "next/server";
import { adminOrdersExportQuerySchema } from "@features/admin/schemas/ordersAdmin.schema";
import { getOrdersForExport } from "@features/admin/services/ordersList.service";
import { buildCsvDocument } from "@features/admin/utils/csv";
import { withAdmin } from "@shared/lib/auth/withAdmin";

function formatCentsCsv(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return "";
  return (cents / 100).toFixed(2).replace(".", ",");
}

function formatDateTimeCsv(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function resolveFileDate(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const year = parts.find((p) => p.type === "year")?.value ?? "0000";
  const month = parts.find((p) => p.type === "month")?.value ?? "00";
  const day = parts.find((p) => p.type === "day")?.value ?? "00";
  return `${year}-${month}-${day}`;
}

const CSV_HEADERS = [
  "Pedido",
  "Data",
  "Status",
  "Cliente",
  "Email",
  "Telefone",
  "CPF",
  "Cidade",
  "UF",
  "CEP",
  "Pagamento",
  "Subtotal (R$)",
  "Desconto (R$)",
  "Cupom",
  "Frete (R$)",
  "Total (R$)",
  "Servico Frete",
  "Rastreio",
  "Transportadora",
  "ME Order ID",
  "ME Status",
  "MP Payment ID",
  "Pago em",
  "Enviado em",
  "Entregue em",
];

export const GET = withAdmin(async (req) => {
  const sp = req.nextUrl.searchParams;
  const parsed = adminOrdersExportQuerySchema.safeParse({
    q: sp.get("q") ?? undefined,
    status: sp.get("status") ?? undefined,
    payment_method: sp.get("payment_method") ?? undefined,
    from: sp.get("from") ?? undefined,
    to: sp.get("to") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Filtros inválidos", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const rows = await getOrdersForExport(parsed.data);
    const csvRows = rows.map((order) => [
      order.order_number,
      formatDateTimeCsv(order.created_at),
      order.status,
      order.full_name,
      order.email,
      order.phone ?? "",
      order.cpf,
      order.city,
      order.state,
      order.cep,
      order.payment_method,
      formatCentsCsv(order.subtotal),
      formatCentsCsv(order.discount),
      order.coupon_code ?? "",
      formatCentsCsv(order.shipping),
      formatCentsCsv(order.total),
      order.shipping_service_name ?? "",
      order.tracking_code ?? "",
      order.tracking_carrier ?? "",
      order.me_order_id ?? "",
      order.me_status ?? "",
      order.mp_payment_id ?? "",
      formatDateTimeCsv(order.paid_at),
      formatDateTimeCsv(order.shipped_at),
      formatDateTimeCsv(order.delivered_at),
    ]);

    const csv = buildCsvDocument(CSV_HEADERS, csvRows);
    const filename = `pedidos-serena-${resolveFileDate()}.csv`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro ao exportar pedidos";
    console.error("[admin/orders/export] error:", message);
    return NextResponse.json({ error: "Erro ao exportar pedidos" }, { status: 500 });
  }
});
