# API Routes (`src/app/api/`)

REST API routes via Next.js App Router (**53 arquivos `route.ts`**). Rotas admin possuem dupla proteção: `src/proxy.ts` + `withAdmin` / `getAdminFromCookies()` no handler. Rate limiting via Upstash configurado em `src/proxy.ts` (`shared/lib/ratelimit.ts`).

> **Referência completa e detalhada de todos os 53 endpoints:** [AGENT/ARCHITECTURE.md](../../../AGENT/ARCHITECTURE.md).

## Resumo por Grupo

### Públicas (12 rotas)

| Rota | Método(s) | Descrição |
|------|-----------|-----------|
| `/api/categories` | `GET` | Lista categorias ativas com subcategorias (`revalidate = 300`) |
| `/api/checkout` | `POST` | Cria pedido ou faz retry em cartão + cobra no MP + e-mail |
| `/api/checkout/coupon/validate` | `POST` | Preview de cupom (validação sem consumir) |
| `/api/checkout/shipping/quote` | `POST` | Cotação de frete via ViaCEP + Melhor Envio (cache Redis 10m) |
| `/api/home/stories` | `GET` | Stories ativos/agendados da home (`?lang=`) |
| `/api/orders/[id]/status` | `GET` | Polling leve de status do pedido (PIX/Boleto) |
| `/api/review/submit` | `POST` | Submissão de avaliação via `review_token` |
| `/api/search` | `GET` | Busca textual com filtros (`subcategory`, `shape`, `color`) |
| `/api/search/facets` | `GET` | Facetas disponíveis no catálogo ativo |
| `/api/site-banners/active` | `GET` | Banners de topo ativos dentro da janela de agendamento |
| `/api/site-settings/[key]` | `GET` | Configuração específica validada contra `SETTING_SCHEMAS` |
| `/api/wishlist` | `GET`, `POST`, `DELETE` | CRUD de favoritos (`anonymous_id`) |

> O rastreio público por número do pedido + e-mail ocorre via Server Component em `/order/track` (`src/app/(app)/order/track/page.tsx`), protegido por `trackLimiter` em `src/proxy.ts`.

### Admin (`/api/admin/*` — 36 rotas)

- **Identidade & Saúde:** `test-email` (`POST`), `melhor-envio/{health,oauth/start,oauth/callback}` (`GET`)
- **Catálogo:** `products` (`GET`/`POST`), `products/[id]` (`PATCH`/`DELETE`), `products/[id]/{images,variants,video}`, `images/[imageId]` (`PATCH`/`DELETE`), `variants/[id]` (`PATCH`/`DELETE`)
- **Taxonomia:** `categories` (`GET`/`POST`), `categories/[id]` (`PATCH`/`DELETE`), `categories/reorder` (`POST`), `categories/[id]/subcategories` (`POST`), `subcategories/[id]` (`PATCH`/`DELETE`), `subcategories/reorder` (`POST`)
- **Pedidos:** `orders/[id]` (`PATCH`), `orders/[id]/shipment` (`POST`/`GET`/`DELETE`), `orders/[id]/refund` (`POST`), `orders/[id]/retry` (`POST`)
- **Promoções & Reviews:** `coupons` (`GET`/`POST`), `coupons/[id]` (`PATCH`/`DELETE`), `reviews/[id]` (`PATCH`/`DELETE`)
- **CMS & Home:** `home-sections` (`GET`/`POST`), `home-sections/[id]` (`PATCH`/`DELETE`), `home-sections/reorder` (`PATCH`), `home-stories` (`GET`/`POST`/`[id]`/`reorder`/`upload`), `site-banners` (`GET`/`POST`/`[id]`), `site-highlight` (`GET`/`PUT`), `site-highlight/upload` (`POST`), `site-settings/[key]` (`PATCH`)

### Webhooks (2 rotas)

| Rota | Autenticação | Descrição |
|------|--------------|-----------|
| `/api/webhooks/mercadopago` | HMAC-SHA256 (`MP_WEBHOOK_SECRET`) | Atualiza status do pedido, grava `coupon_usages` e envia e-mails |
| `/api/webhooks/melhor-envio` | Query `?token=` (`MELHOR_ENVIO_WEBHOOK_SECRET`) | Persiste tracking, atualiza status e dispara convite de review ao entregar |

### Crons (3 rotas — `Authorization: Bearer CRON_SECRET`)

| Rota | Descrição |
|------|-----------|
| `/api/cron/expire-orders` | Cancela `pending` com `expires_at < now()` (PIX +30min, Boleto +2 dias) |
| `/api/cron/refresh-tracking` | Polling de rastreio Melhor Envio para pedidos `shipped` |
| `/api/cron/retry-failed-payments` | Dispara e-mail de recuperação para `payment_failed` após 2h |

## Padrões

- **Auth admin:** `withAdmin(handler)` → `401` automático
- **Validação:** `safeParse` Zod → `400` com `issues`
- **JSON malformado:** `await req.json().catch(() => null)` → `400`
- **Resposta:** sempre `NextResponse.json(...)`
- **Body fields:** `snake_case` (matching DB)
- **Rate limiting:** configurado em `src/proxy.ts`, limiters em `shared/lib/ratelimit.ts`
