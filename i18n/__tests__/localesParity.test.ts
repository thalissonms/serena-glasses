/**
 * Testes de paridade estrutural, interpolação e pluralização v4 entre locales.
 */

import { describe, expect, it } from "vitest";
import { enUS, esES, ptBR } from "@i18n/locales";

const LOCALES = {
  "pt-BR": ptBR,
  "en-US": enUS,
  "es-ES": esES,
} as const;

const VAR_RE = /\{\{([^}]+)\}\}/g;

function flattenLeaves(obj: unknown, prefix = ""): Record<string, string> {
  if (typeof obj === "string") {
    return { [prefix]: obj };
  }
  if (!obj || typeof obj !== "object") {
    return {};
  }
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const key = prefix ? `${prefix}.${k}` : k;
    Object.assign(out, flattenLeaves(v, key));
  }
  return out;
}

function extractVars(value: string): string[] {
  const vars = new Set<string>();
  for (const match of value.matchAll(VAR_RE)) {
    if (match[1]) vars.add(match[1].trim());
  }
  return [...vars].sort();
}

describe("i18n locales parity", () => {
  const ptNamespaces = Object.keys(ptBR).sort();

  it("todos os idiomas expõem exatamente os mesmos namespaces", () => {
    expect(Object.keys(enUS).sort()).toEqual(ptNamespaces);
    expect(Object.keys(esES).sort()).toEqual(ptNamespaces);
  });

  it("nenhuma tradução possui sufixo legado _plural de i18next v3", () => {
    for (const [localeName, resources] of Object.entries(LOCALES)) {
      const leaves = flattenLeaves(resources);
      const legacyKeys = Object.keys(leaves).filter((k) => k.endsWith("_plural"));
      expect(legacyKeys, `${localeName} possui chaves _plural legadas`).toEqual([]);
    }
  });

  it("todas as chaves, strings não vazias e placeholders batem 1:1 com pt-BR", () => {
    for (const ns of ptNamespaces) {
      const ptLeaves = flattenLeaves((ptBR as Record<string, unknown>)[ns]);
      const ptKeys = Object.keys(ptLeaves).sort();

      for (const localeName of ["en-US", "es-ES"] as const) {
        const otherNs = (LOCALES[localeName] as Record<string, unknown>)[ns];
        const otherLeaves = flattenLeaves(otherNs);
        const otherKeys = Object.keys(otherLeaves).sort();

        expect(otherKeys, `Diferença de chaves em ${localeName}/${ns}`).toEqual(ptKeys);

        for (const key of ptKeys) {
          expect(
            otherLeaves[key]?.trim().length ?? 0,
            `${localeName}/${ns}.${key} está vazio`,
          ).toBeGreaterThan(0);

          expect(
            extractVars(otherLeaves[key]),
            `Placeholders divergentes em ${localeName}/${ns}.${key}`,
          ).toEqual(extractVars(ptLeaves[key]));
        }
      }

      for (const key of ptKeys) {
        expect(ptLeaves[key].trim().length, `pt-BR/${ns}.${key} está vazio`).toBeGreaterThan(0);
      }
    }
  });
});
