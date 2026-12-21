# Internacionalização (i18n)

3 idiomas suportados: **pt-BR** (padrão), **en-US**, **es-ES**. Baseado em `i18next` + `react-i18next`.

> Mapa completo da arquitetura do projeto em [AGENT/ARCHITECTURE.md](../AGENT/ARCHITECTURE.md).

## Estrutura

```txt
i18n/
├── i18n.ts                Config do i18next (namespaces, fallback)
├── i18nProvider.tsx       Provider React
└── locales/
    ├── pt-BR/             6 JSONs globais + index.ts (registra os 7 namespaces)
    ├── en-US/             6 JSONs globais + index.ts
    ├── es-ES/             6 JSONs globais + index.ts
    └── index.ts           Re-export agregado
```

## Dois tipos de tradução (7 namespaces registrados)

| Tipo | Localização | Namespaces atuais |
|---|---|---|
| Global | `i18n/locales/{locale}/{namespace}.json` | `checkout`, `general`, `home`, `nav`, `products`, `search` |
| Feature-scoped | `features/<feature>/translations/{locale}.json` | `wishlist` (`features/wishlist/translations/{locale}.json`) |

## Como usar

```tsx
"use client";
import { useTranslation } from "react-i18next";

const { t } = useTranslation("namespace");
return <h1>{t("page.title")}</h1>;
```

## Conteúdo dinâmico do banco

Categorias, subcategorias, banners e stories do DB usam colunas localizadas (`name_pt`, `name_en`, `name_es`, etc.). O storefront seleciona via `pickLocale(entity, lang)` (`shared/utils/pickLocale.ts`); o `/admin` opera em PT-BR (`name_pt`).

## Regras

- Adicionar keys nos **3 idiomas** (`pt-BR`, `en-US`, `es-ES`) ao mesmo tempo e registrar novos namespaces em `i18n/locales/{locale}/index.ts`.
- Keys em `camelCase`: `t("page.colorLabel")` não `t("page.color_label")`.
- Máximo 3 níveis de aninhamento.
