/**
 * i18n: es-ES — agrega e valida estruturalmente todos os namespaces do idioma espanhol contra `ptBR`.
 *
 * Garante paridade de chaves em tempo de compilação além dos testes Vitest.
 *
 * Usado em: i18n/i18n.ts, i18n/locales/index.ts.
 */
import wishlistEs from "@features/wishlist/translations/es-ES.json";
import type { ptBR } from "@i18n/locales/pt-BR";
import checkout from "./checkout.json";
import general from "./general.json";
import home from "./home.json";
import navBarEs from "./nav.json";
import products from "./products.json";
import search from "./search.json";

type DeepStringShape<T> = {
  [K in keyof T]: T[K] extends string ? string : DeepStringShape<T[K]>;
};

export const esES = {
  general,
  home,
  products,
  checkout,
  nav: navBarEs,
  wishlist: wishlistEs,
  search,
} satisfies DeepStringShape<typeof ptBR>;
