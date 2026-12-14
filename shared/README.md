# Shared

Código reutilizável cross-feature. Tudo que é usado por 2+ features ou tem responsabilidade global vive aqui.

> Para o mapa completo do repositório, consulte [AGENT/ARCHITECTURE.md](../AGENT/ARCHITECTURE.md).

## Estrutura

| Diretório | Propósito | Destaques |
|---|---|---|
| `components/` | Componentes UI cross-feature | Forms (`inputs/` + `rhf.tsx`), Layout (`TopBanner`, `Footer`, `Logos`, `Backgrounds`, `svg`), `ui/` (`ButtonIconY2K`, `EmptyListMobile`, `ListItemMobile`, `PageTitle`, `Pills`, `Y2KBadge`), `CapturePopup*`, `DynamicLucideIcon`, `MobileProductFeed`, `WhatsAppFloat`, `Y2KToaster` |
| `config/` | Configuração global | `siteConfig.ts` — metadados do site e OpenGraph |
| `hooks/` | Hooks utilitários | `useIsDesktop`, `useMounted`, `useSiteSettings` |
| `lib/` | Integrações externas | Supabase (3 clients), Mercado Pago (`getMpPayment`, `getMpRefund`), Melhor Envio (`meRequest`, `calculateShippingOptions`), auth helpers (`requireAdmin`, `withAdmin`), rate limiting Upstash, ViaCEP, `y2kToast` |
| `location/` | Enums de localização | `location.enum.ts` — estados BR |
| `navigation/` | Navegação desktop + mobile DB-driven | `Nav`, `NavPages`, `NavSearch`, `MobileNav`, `NavBottom`, `NavMobileTopBar`, `ModalPresence`, `PageInterceptTransition`, `isActive` |
| `providers/` | React Context Providers | `ThemeProvider` (dark mode), `QueryProvider` (React Query), `AnimationProvider` (`LazyMotion` strict) |
| `utils/` | Funções puras cross-feature | `effectiveInstallments`, `pickLocale`, `anonymousId`, `validators`, `validateUpload`, `slugifyCity`, `smartShare`, `typography/` |

> **Nota:** `formatPrice` vive em `@features/products/utils/formatPrice` (importado cross-feature via alias).

## Clientes Supabase

| Cliente | Arquivo | Uso |
|---|---|---|
| `getSupabaseServer()` | `lib/supabase/server.ts` | Service/API admin — bypass RLS (`service_role`, singleton lazy) |
| `createSupabaseServerAuthClient()` | `lib/supabase/server-auth.ts` | Server Component / Route Handler que lê sessão via cookies |
| `supabase` | `lib/supabase/client.ts` | Client Component (login admin — preferir API route para dados) |

## Auth Helpers

| Helper | Contexto | Comportamento |
|---|---|---|
| `withAdmin(handler)` | API route handler | `401` automático se não-admin |
| `requireAdmin(loginPath)` | Server Component | Redirect para `/admin/login` |
| `getAdminFromCookies()` | Ambos | Retorna `{ id, email }` ou `null` |

## Quando algo vai para `shared/`

- Usado por **2+ features**
- Responsabilidade global (providers, navegação, config, auth)
- Componente UI primitivo (`Button`, `Y2KBadge`, inputs RHF)
- Integração com serviço externo (Supabase, MP, Melhor Envio, Upstash, ViaCEP)
