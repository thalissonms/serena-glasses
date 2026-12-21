/**
 * Const: emailTemplatesMock — catálogo de templates transacionais e HTML de preview no admin.
 */
export interface EmailTemplateDescriptor {
  key: string;
  name: string;
  trigger: string;
  description: string;
  fn: string;
  subject: string;
}

export const EMAIL_TEMPLATES_LIST: EmailTemplateDescriptor[] = [
  { key: "order_received", name: "Pedido Recebido", trigger: "Criação do pedido (pré-pagamento)", description: "Confirmação imediata após o cliente finalizar o checkout, aguardando aprovação do pagamento.", fn: "buildOrderReceivedEmail", subject: "Recebemos seu pedido #{{ORDER_NUMBER}}" },
  { key: "order_confirmed", name: "Pedido Confirmado", trigger: "Pagamento aprovado via Mercado Pago", description: "Enviado quando o webhook do MP confirma o pagamento. Inclui itens, total e estimativa de envio.", fn: "buildOrderConfirmedEmail", subject: "Pagamento confirmado! #{{ORDER_NUMBER}}" },
  { key: "order_shipped", name: "Pedido Enviado", trigger: "Admin insere código de rastreamento", description: "Enviado quando o admin adiciona o tracking code no painel. Contém link de rastreamento Melhor Envio.", fn: "buildOrderShippedEmail", subject: "Seu pedido saiu para entrega! #{{ORDER_NUMBER}}" },
  { key: "order_delivered", name: "Pedido Entregue", trigger: "Status atualizado para 'delivered'", description: "Confirmação de entrega. Convida o cliente a avaliar o produto via link direto.", fn: "buildOrderDeliveredEmail", subject: "Seu pedido foi entregue! #{{ORDER_NUMBER}}" },
  { key: "order_cancelled", name: "Pedido Cancelado", trigger: "Admin cancela ou webhook MP de cancelamento", description: "Notifica o cliente sobre o cancelamento. Inclui motivo e prazo estimado de reembolso se aplicável.", fn: "buildOrderCancelledEmail", subject: "Pedido #{{ORDER_NUMBER}} cancelado" },
  { key: "payment_retry", name: "Lembrete de Pagamento", trigger: "Pedido pendente há mais de 24h", description: "Lembrete automático para pedidos com pagamento ainda não aprovado. Link de retry incluído.", fn: "buildOrderPaymentRetryEmail", subject: "Seu pedido ainda está aguardando pagamento" },
];

export const MOCK_EMAIL_PREVIEW_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: 'Poppins', Arial, sans-serif; background: #fff5fa; margin: 0; padding: 24px; }
    .wrap { max-width: 580px; margin: 0 auto; background: #fff; border: 1px solid #fce7f3; }
    .hdr { background: #0f0f0f; padding: 28px 24px; text-align: center; }
    .hdr h1 { color: #FF00B6; font-size: 20px; margin: 0; letter-spacing: 2px; text-transform: uppercase; }
    .hdr p { color: #888; font-size: 11px; margin: 6px 0 0; }
    .body { padding: 24px; }
    .body p { color: #333; font-size: 13px; line-height: 1.6; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    td { padding: 12px 8px; border-bottom: 1px solid #fce7f3; font-size: 13px; }
    .total-row td { border: none; font-weight: 700; font-size: 16px; color: #FF00B6; padding-top: 16px; }
    .footer { background: #f9f9f9; padding: 16px 24px; text-align: center; font-size: 11px; color: #aaa; border-top: 1px solid #fce7f3; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="hdr"><h1>Serena Glasses</h1><p>Pedido confirmado</p></div>
    <div class="body">
      <p>Olá, <strong>Cliente</strong>! Seu pedido foi confirmado com sucesso.</p>
      <table>
        <tr><td>Óculos Modelo XYZ · Rosa · 1x</td><td style="text-align:right">R$ 189,00</td></tr>
        <tr><td>Óculos Modelo ABC · Preto · 1x</td><td style="text-align:right">R$ 219,00</td></tr>
        <tr class="total-row"><td>Total</td><td style="text-align:right">R$ 408,00</td></tr>
      </table>
      <p style="font-size:12px;color:#999">Entrega estimada: 5–8 dias úteis via Correios PAC.</p>
    </div>
    <div class="footer">Serena Glasses &mdash; contato@serenaglasses.com.br</div>
  </div>
</body>
</html>`;
