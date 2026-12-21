/**
 * @vitest-environment node
 * Tests: auditSchemas — regressão para schemas Zod v4, parsers, primitivos e validação de upload.
 *
 * Garante que patches parciais não injetem defaults e bloqueiem payloads/arquivos inválidos.
 */
import { describe, expect, it } from "vitest";
import { categoryPatchSchema } from "@features/admin/schemas/category.schema";
import {
  couponPatchSchema,
  validateMergedCouponState,
} from "@features/admin/schemas/couponCreate.schema";
import { productPatchSchema } from "@features/admin/schemas/product/payload/productEdit.schema";
import { siteBannerPatchSchema } from "@features/admin/schemas/siteBanner.schema";
import { isValidBrlPrice, parsePrice } from "@features/admin/utils/parsePrice";
import {
  brPhoneSchema,
  cpfSchema,
  dbIdSchema,
  httpUrlSchema,
  safeHrefSchema,
} from "@shared/schemas/primitives.schema";
import { isSettingKey } from "@shared/schemas/siteSettings.schema";
import { validateUploadContent } from "@shared/utils/validateUpload";

function makeBinaryFile(header: number[], name: string, type: string): File {
  const bytes = new Uint8Array(Math.max(header.length, 24));
  bytes.set(header, 0);
  return new File([bytes], name, { type });
}

describe("PATCH schemas sem injeção silenciosa de defaults (.partial() em Zod v4)", () => {
  it("couponPatchSchema preserva objeto vazio e alterações isoladas sem injetar defaults", () => {
    expect(couponPatchSchema.parse({})).toEqual({});
    expect(couponPatchSchema.parse({ active: false })).toEqual({ active: false });
    expect(couponPatchSchema.parse({ free_shipping: false })).toEqual({ free_shipping: false });
  });

  it("categoryPatchSchema preserva objeto vazio e active isolado", () => {
    expect(categoryPatchSchema.parse({})).toEqual({});
    expect(categoryPatchSchema.parse({ active: false })).toEqual({ active: false });
  });

  it("siteBannerPatchSchema preserva objeto vazio e active isolado", () => {
    expect(siteBannerPatchSchema.parse({})).toEqual({});
    expect(siteBannerPatchSchema.parse({ active: false })).toEqual({ active: false });
  });

  it("validateMergedCouponState detecta conflitos entre desconto percentual e limite", () => {
    expect(
      validateMergedCouponState({ discount_type: "percentage", discount_value: 150 }),
    ).toBeTruthy();
    expect(
      validateMergedCouponState({ discount_type: "percentage", discount_value: 20, applies_to: "all" }),
    ).toBeNull();
  });
});

describe("parsePrice e isValidBrlPrice", () => {
  it("interpreta separadores PT-BR e ponto decimal corretamente", () => {
    expect(parsePrice("1.299,90")).toBe(129990);
    expect(parsePrice("129,90")).toBe(12990);
    expect(parsePrice("129.90")).toBe(12990);
  });

  it("rejeita strings com lixo não numérico", () => {
    expect(Number.isNaN(parsePrice("12abc"))).toBe(true);
    expect(isValidBrlPrice("12abc")).toBe(false);
  });

  it("respeita regra de zero apenas quando allowZero = true", () => {
    expect(isValidBrlPrice("0,00")).toBe(false);
    expect(isValidBrlPrice("0,00", true)).toBe(true);
    expect(isValidBrlPrice("1.299,90")).toBe(true);
  });
});

describe("safeHrefSchema e httpUrlSchema", () => {
  it("aceita rotas relativas seguras e URLs HTTP(S)", () => {
    expect(safeHrefSchema.safeParse("/products/luna").success).toBe(true);
    expect(safeHrefSchema.safeParse("https://serenaglasses.com.br").success).toBe(true);
    expect(httpUrlSchema.safeParse("https://serenaglasses.com.br/video.mp4").success).toBe(true);
  });

  it("rejeita protocolos perigosos e protocol-relative URLs", () => {
    for (const unsafe of ["javascript:alert(1)", "data:text/html,x", "//evil.com"]) {
      expect(safeHrefSchema.safeParse(unsafe).success).toBe(false);
      expect(httpUrlSchema.safeParse(unsafe).success).toBe(false);
    }
    expect(httpUrlSchema.safeParse("/products/luna").success).toBe(false);
  });
});

describe("isSettingKey — proteção contra keys de Object.prototype", () => {
  it("rejeita chaves herdadas de protótipo e aceita apenas chaves explícitas", () => {
    expect(isSettingKey("toString")).toBe(false);
    expect(isSettingKey("constructor")).toBe(false);
    expect(isSettingKey("__proto__")).toBe(false);

    expect(isSettingKey("free_shipping")).toBe(true);
    expect(isSettingKey("pixels")).toBe(true);
    expect(isSettingKey("whatsapp")).toBe(true);
  });
});

describe("Primitivos brasileiros e IDs de banco (cpfSchema, brPhoneSchema, dbIdSchema)", () => {
  it("valida CPF com dígitos verificadores reais e rejeita sequências inválidas", () => {
    expect(cpfSchema.safeParse("529.982.247-25").success).toBe(true);
    expect(cpfSchema.safeParse("52998224725").success).toBe(true);
    expect(cpfSchema.safeParse("111.111.111-11").success).toBe(false);
    expect(cpfSchema.safeParse("529.982.247-00").success).toBe(false);
  });

  it("valida telefones celulares e fixos brasileiros com DDD válido", () => {
    expect(brPhoneSchema.safeParse("(11) 98765-4321").success).toBe(true);
    expect(brPhoneSchema.safeParse("(11) 3456-7890").success).toBe(true);
    expect(brPhoneSchema.safeParse("1198765").success).toBe(false);
    expect(brPhoneSchema.safeParse("(00) 98765-4321").success).toBe(false);
    expect(brPhoneSchema.safeParse("(11) 88765-4321").success).toBe(false);
  });

  it("aceita UUIDs de seed zerados e UUIDs v4, rejeitando formatos inválidos", () => {
    expect(dbIdSchema.safeParse("00000000-0000-0000-0000-000000000001").success).toBe(true);
    expect(dbIdSchema.safeParse("550e8400-e29b-41d4-a716-446655440000").success).toBe(true);
    expect(dbIdSchema.safeParse("not-a-uuid").success).toBe(false);
    expect(dbIdSchema.safeParse("").success).toBe(false);
  });
});

describe("productPatchSchema — integridade de preço, peso e mídia", () => {
  it("rejeita preço zero, peso zero/nulo, compare_at_price <= price e video javascript:", () => {
    expect(productPatchSchema.safeParse({ price: 0 }).success).toBe(false);
    expect(productPatchSchema.safeParse({ weight: 0 }).success).toBe(false);
    expect(productPatchSchema.safeParse({ weight: null }).success).toBe(false);
    expect(productPatchSchema.safeParse({ price: 20000, compare_at_price: 15000 }).success).toBe(
      false,
    );
    expect(productPatchSchema.safeParse({ video_url: "javascript:alert(1)" }).success).toBe(false);
  });

  it("aceita patches parciais válidos", () => {
    expect(productPatchSchema.safeParse({ weight: 150 }).success).toBe(true);
    expect(
      productPatchSchema.safeParse({
        price: 19900,
        compare_at_price: 25900,
        video_url: "https://cdn.serenaglasses.com.br/demo.mp4",
      }).success,
    ).toBe(true);
  });
});

describe("validateUploadContent — proteção contra FormData strings e spoof ftypavif", () => {
  it("retorna ok: false com status 400 sem lançar exceção para string ou null", async () => {
    const strRes = await validateUploadContent("not-a-file", {
      allowedTypes: ["video/mp4"],
      maxBytes: 1024 * 1024,
    });
    expect(strRes.ok).toBe(false);
    if (!strRes.ok) expect(strRes.response.status).toBe(400);

    const nullRes = await validateUploadContent(null, {
      allowedTypes: ["image/jpeg"],
      maxBytes: 1024 * 1024,
    });
    expect(nullRes.ok).toBe(false);
    if (!nullRes.ok) expect(nullRes.response.status).toBe(400);
  });

  it("rejeita imagem AVIF mascarada com MIME video/mp4 (ftypavif)", async () => {
    const avifSpoof = makeBinaryFile(
      [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66],
      "fake.mp4",
      "video/mp4",
    );
    const res = await validateUploadContent(avifSpoof, {
      allowedTypes: ["video/mp4"],
      maxBytes: 1024 * 1024,
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.response.status).toBe(400);
  });

  it("aceita vídeos MP4 legítimos com brands ftypisom e ftypmp42", async () => {
    const isom = makeBinaryFile(
      [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d],
      "reel.mp4",
      "video/mp4",
    );
    const mp42 = makeBinaryFile(
      [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32],
      "reel2.mp4",
      "video/mp4",
    );

    const r1 = await validateUploadContent(isom, {
      allowedTypes: ["video/mp4"],
      maxBytes: 1024 * 1024,
    });
    expect(r1.ok).toBe(true);
    if (r1.ok) {
      expect(r1.mime).toBe("video/mp4");
      expect(r1.ext).toBe("mp4");
    }

    const r2 = await validateUploadContent(mp42, {
      allowedTypes: ["video/mp4"],
      maxBytes: 1024 * 1024,
    });
    expect(r2.ok).toBe(true);
    if (r2.ok) {
      expect(r2.mime).toBe("video/mp4");
      expect(r2.ext).toBe("mp4");
    }
  });
});
