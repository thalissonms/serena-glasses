/**
 * Const: blingPlan — fases e pré-requisitos da integração planejada com Bling ERP.
 */
export const BLING_PHASES = [
  {
    num: 1,
    title: "Credenciais & OAuth",
    items: [
      "App criado no painel Bling (Mais → API → Aplicativos)",
      "Tabela bling_tokens no Supabase (singleton, uma linha)",
      "Vars: BLING_CLIENT_ID, BLING_CLIENT_SECRET, BLING_WEBHOOK_SECRET",
      "Client lib shared/lib/bling/client.ts com auto-refresh de token OAuth 2.0",
    ],
  },
  {
    num: 2,
    title: "Criação de Pedidos no Bling",
    items: [
      "createOrderInBling() chamado após pagamento MP aprovado (webhook existente)",
      "Mapeia order Supabase → formato Bling v3: cliente, itens, endereço",
      "Bling gera NF-e automaticamente após receber o pedido",
    ],
  },
  {
    num: 3,
    title: "Sincronização de Estoque",
    items: [
      "Endpoint POST /api/webhooks/bling recebe atualizações de estoque",
      "Valida assinatura via BLING_WEBHOOK_SECRET (HMAC-SHA256)",
      "Atualiza product_variants.stock no Supabase em tempo real",
    ],
  },
  {
    num: 4,
    title: "Dashboard de Monitoramento",
    items: [
      "Card de saúde: expiração do token, último sync, erros recentes",
      "Botão de re-sincronização manual de estoque",
      "Log de pedidos enviados ao Bling com status e ID NF-e",
    ],
  },
];

export const BLING_PREREQS = [
  "Conta Bling ativa com API v3 habilitada",
  "App criado no painel Bling com escopos: pedidos.vendas, produtos, estoques, notasfaisais",
  "Redirect URI configurado: https://serenaglasses.com/api/bling/callback",
  "Variáveis BLING_CLIENT_ID, BLING_CLIENT_SECRET, BLING_WEBHOOK_SECRET no Vercel",
  "Migration executada: CREATE TABLE bling_tokens (...)",
];
