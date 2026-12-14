# Shared: Navigation

> Mapa completo da arquitetura do projeto em [AGENT/ARCHITECTURE.md](../../AGENT/ARCHITECTURE.md).

## Objetivo
Centraliza toda a lógica e os artefatos relacionados à navegação principal (desktop + mobile + modais interceptados `@modal`):
- Desktop: `components/Nav.tsx`, `NavLogo.tsx`, `NavPages.tsx`, `NavSearch.tsx`, `NavActions.tsx`, `Breadcrumb.tsx`
- Mobile: `components/mobile/MobileNav.tsx`, `NavBottom.tsx`, `NavMobileTopBar.tsx`, `modals/{ModalNavHeader,ModalPresence,PageInterceptTransition}.tsx`
- Utilidades e hooks: `utils/isActive.ts`, `hooks/useBackIntercept.ts`, `types/breadcrumb.types.ts`

## Fonte das páginas de navegação

As páginas do menu são **DB-driven** via `useCategories()` (hook em `@features/categories/hooks/useCategories`). Cada categoria no banco possui `kind: 'category' | 'flag'`, `slug`, `icon_name` e nomes localizados (`name_pt / name_en / name_es`).

- Para adicionar uma nova página de navegação, crie a categoria via `/admin/categories`.
- A label localizada é obtida via `pickLocale(category, lang)` (`shared/utils/pickLocale.ts`).
- O ícone é obtido via `getCategoryIcon(category.icon_name)` (`features/products/utils/getCategoryIcon.ts`).

Toda navegação reflete o banco em tempo real.

## Regras de detecção de ativo (`isActive`)
- `/` só ativa se o pathname for exatamente `/`.
- Match exato ativa.
- Subrotas (`/outlet/promos`) ativam a rota base (`/outlet`).
- Evita falso positivo (`/outlet-vip` não ativa `/outlet`).

## Acessibilidade
- `aria-current="page"` aplicado para item ativo (desktop e mobile).
- Estrutura semântica: `<nav><ul><li><Link />` no desktop.

## Testes
- Teste de `isActive` em `shared/navigation/__tests__/isActive.test.ts` (Vitest — nota: import legado `@features/navigation/...` pendente de ajuste para `@shared/navigation/...`).
