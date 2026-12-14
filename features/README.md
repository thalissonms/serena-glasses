# Features

Arquitetura feature-based: cada feature é uma fatia de domínio autocontida com seus próprios componentes, hooks, services, tipos, etc.

> Para o mapa completo da estrutura do projeto (incluindo rotas, APIs e módulo de navegação em `shared/navigation/`), consulte [AGENT/ARCHITECTURE.md](../AGENT/ARCHITECTURE.md).

## Mapa de features (12 módulos)

| Feature | Descrição | Subdirs |
|---|---|---|
| `admin/` | Painel administrativo Cyber Terminal (`/admin`): CRUD de produtos (5 abas em cascata), pedidos, categorias/subs, cupons, stories, banners, highlight, home sections, reviews, settings | 9 |
| `cart/` | Carrinho de compras com persistência via Zustand (`serena-cart`) | 4 |
| `categories/` | Hooks (`useCategories`) e tipos para categorias DB-driven | 2 |
| `checkout/` | Fluxo de checkout completo: formulário RHF, pagamento (PIX/boleto/cartão), retry in-session, ViaCEP, validação de estoque e parcelas | 7 |
| `coupons/` | Sistema de cupons: validação server-side, tipos e constantes | 3 |
| `emails/` | Templates transacionais (Resend): confirmação, recebido, envio, entrega, retry, cancelamento e convite de review | 2 |
| `home/` | Página inicial: stories, showcase, polaroid carousel, `DynamicHomeSections`, `SiteHighlight`, `StoryViewerOverlay` | 6 |
| `orders/` | Rastreio público de pedidos (`/order/track`) e detalhes | 1 |
| `products/` | Catálogo de produtos: listagem, filtros, página/modal de produto, variantes, reservas de estoque e `formatPrice` | 7 |
| `reviews/` | Formulário público de avaliação via `review_token` (`/avaliar/[token]`) | 1 |
| `search/` | Busca full-text com facets, filtros e modal mobile | 5 |
| `wishlist/` | Lista de desejos com `anonymous_id` e traduções próprias | 3 |

> **Nota:** A navegação (`Nav`, `MobileNav`, `NavBottom`, `@modal` helpers) foi movida de `features/navigation/` para `shared/navigation/`.

## Estrutura padrão de uma feature

```txt
features/<feature>/
├── components/        Componentes React (desktop + mobile/)
│   └── mobile/        Variantes mobile-only
├── hooks/             Custom hooks (useX.ts ou *.hook.ts)
├── services/          Data fetching server-side (xxx.service.ts) ou client fetch (admin)
├── store/             Zustand stores (xxx.store.ts)
├── schemas/           Schemas Zod (xxx.schema.ts)
├── providers/         Providers escopados da feature (ex.: checkout.rhf.tsx)
├── templates/         Templates HTML (ex.: emails/templates/)
├── types/             Tipos e interfaces (preferir xxx.types.ts para novos)
├── consts/            Constantes (xxx.const.ts)
├── config/            Config estática derivada
├── translations/      i18n feature-scoped (pt-BR.json, en-US.json, es-ES.json)
├── utils/             Funções puras (sem side-effects)
├── mappers/           Mappers Form/DB → payload/domain
├── enums/             Enums e unions
├── mock/              Dados de mock para dev
└── __tests__/         Testes Vitest
```

> Cada subpasta é criada somente quando há conteúdo.

## Regras de dependência

- **Dentro da mesma feature:** path relativo (`../consts/orders.const`) ou alias
- **Cruzando features:** sempre alias `@features/<feature>/...`
- **Utils puros** de outra feature: OK importar cross-feature (ex.: `@features/products/utils/formatPrice`)
- **Componentes client** de outra feature: NÃO importar — mover para `shared/components/`

## Testes

- **Features com `__tests__/`:** `admin`, `home`, `products`
- **Módulos em `shared/` com `__tests__/`:** `config`, `navigation`, `utils`
- **Stack:** Vitest + Testing Library (`jsdom`)
