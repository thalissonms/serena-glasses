"use client";
/**
 * Component: MercadoPagoIntegrationClient — painel diagnóstico read-only do Mercado Pago.
 *
 * Exibe ambiente detectado, checklist booleano de env vars, regras comerciais ativas,
 * webhook copiável e últimos 15 pedidos com erros de pagamento.
 *
 * Usado em: src/app/admin/(app)/integrations/mercadopago/page.tsx.
 */

import Link from "next/link";
import { clsx } from "clsx";
import { CreditCard } from "lucide-react";
import {
  CornerPanel,
  EnvChecklistRow,
  WebhookUrlCard,
} from "@features/admin/components/integrations/IntegrationBits";
import { Badge } from "@features/admin/components/primitives/Badge";
import { PageHeader } from "@features/admin/components/primitives/PageHeader";
import { Table, type TableColumn } from "@features/admin/components/primitives/Table";
import type {
  MercadoPagoIntegrationInfo,
  MercadoPagoOrderSummary,
} from "@features/admin/types/integrations.types";

interface MercadoPagoIntegrationClientProps {
  info: MercadoPagoIntegrationInfo;
}

const DATE_FORMATTER = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

function renderOrderStatusBadge(status: string) {
  switch (status) {
    case "paid":
      return <Badge variant="paid" />;
    case "processing":
      return <Badge variant="processing" />;
    case "shipped":
      return <Badge variant="shipped" />;
    case "delivered":
      return <Badge variant="delivered" />;
    case "cancelled":
      return <Badge variant="cancelled" />;
    case "refunded":
      return <Badge variant="refunded" />;
    case "payment_failed":
      return <Badge variant="refunded" label="Falhou" />;
    default:
      return <Badge variant="pending" label={status === "pending" ? undefined : status} />;
  }
}

const COLUMNS: TableColumn<MercadoPagoOrderSummary>[] = [
  {
    key: "orderNumber",
    label: "Pedido",
    render: (row) => (
      <Link
        href={`/admin/orders/${row.id}`}
        className="text-brand-pink hover:text-white underline decoration-brand-pink/40 underline-offset-4 transition-colors font-semibold"
      >
        #{row.orderNumber}
      </Link>
    ),
  },
  {
    key: "mpPaymentId",
    label: "MP Payment ID",
    render: (row) => (
      <span className="text-white/70">{row.mpPaymentId ?? "—"}</span>
    ),
  },
  {
    key: "paymentMethod",
    label: "Método",
    render: (row) => (
      <span className="uppercase text-white/60">{row.paymentMethod}</span>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (row) => renderOrderStatusBadge(row.status),
  },
  {
    key: "paymentError",
    label: "Erro de Pagamento",
    render: (row) =>
      row.paymentError ? (
        <span className="text-red-400 block max-w-[260px] truncate" title={row.paymentError}>
          {row.paymentError}
        </span>
      ) : (
        <span className="text-white/25">—</span>
      ),
  },
  {
    key: "createdAt",
    label: "Data",
    align: "right",
    render: (row) => (
      <span className="text-white/45">
        {row.createdAt ? DATE_FORMATTER.format(new Date(row.createdAt)) : "—"}
      </span>
    ),
  },
];

export function MercadoPagoIntegrationClient({ info }: MercadoPagoIntegrationClientProps) {
  const envLabel = info.isSandbox ? "SANDBOX" : "PRODUÇÃO";

  return (
    <div className="space-y-6">
      <PageHeader
        icon={CreditCard}
        title="Mercado Pago"
        subtitle="Diagnóstico operacional read-only // gateway, webhook e erros recentes"
        actions={
          <span
            className={clsx(
              "inline-flex items-center px-3 py-1 font-mono text-[11px] uppercase tracking-widest border rounded-none whitespace-nowrap",
              info.isSandbox
                ? "text-[#FFD700] border-[#FFD700]/40 bg-[#FFD700]/5"
                : "text-emerald-400 border-emerald-500/40 bg-emerald-500/5",
            )}
          >
            {`[ ${envLabel} ]`}
          </span>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CornerPanel title="Checklist de Variáveis de Ambiente">
          <EnvChecklistRow
            envName="MP_ACCESS_TOKEN"
            configured={info.envVars.accessTokenConfigured}
            hint={`Ambiente detectado: ${envLabel} (valor nunca exposto)`}
          />
          <EnvChecklistRow
            envName="NEXT_PUBLIC_MP_PUBLIC_KEY"
            configured={info.envVars.publicKeyConfigured}
            hint="Chave pública usada na tokenização do cartão"
          />
          <EnvChecklistRow
            envName="MP_WEBHOOK_SECRET"
            configured={info.envVars.webhookSecretConfigured}
            hint="Assinatura HMAC-SHA256 dos webhooks"
          />
        </CornerPanel>

        <div className="space-y-6">
          <WebhookUrlCard
            title="Webhook de Pagamentos"
            url={info.webhookUrl}
            secretEnvName="MP_WEBHOOK_SECRET"
            secretConfigured={info.envVars.webhookSecretConfigured}
          />

          <CornerPanel title="Regras Comerciais Ativas">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Desconto PIX", value: `${info.rules.pixDiscountPercent}%` },
                { label: "Tentativas Cartão", value: `${info.rules.maxCardAttempts}x` },
                { label: "Validade PIX", value: info.rules.pixExpirationLabel },
                { label: "Validade Boleto", value: info.rules.boletoExpirationLabel },
              ].map((rule) => (
                <div
                  key={rule.label}
                  className="border border-white/10 bg-[#0a0a0a] p-3 rounded-none"
                >
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/35">
                    {rule.label}
                  </p>
                  <p className="font-mono text-[15px] text-brand-pink font-bold mt-1">
                    {rule.value}
                  </p>
                </div>
              ))}
            </div>
          </CornerPanel>
        </div>
      </div>

      <div className="space-y-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-brand-pink/70">
          {"// Últimos 15 pedidos e erros de pagamento"}
        </p>
        <Table
          columns={COLUMNS}
          data={info.recentOrders}
          keyExtractor={(row) => row.id}
          emptyMessage="Nenhum pedido registrado"
        />
      </div>
    </div>
  );
}
