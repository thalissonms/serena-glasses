/**
 * Schema: primitives — validadores Zod v4 canônicos compartilhados entre vitrine, admin e APIs.
 *
 * Centraliza UUID/GUID, slug, hex color, e-mail, URLs seguras, datas ISO, CEP, CPF e telefone BR.
 *
 * Usado em: schemas de features e API routes.
 */
import { z } from "zod";
import { isValidBRPhone, isValidCPF } from "@shared/utils/validators";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export const dbIdSchema = z.guid("ID inválido");

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Obrigatório")
  .max(120, "Máximo 120 caracteres")
  .regex(SLUG_REGEX, "Apenas letras minúsculas, números e hífens");

export const shortSlugSchema = z
  .string()
  .trim()
  .min(1, "Obrigatório")
  .max(40, "Máximo 40 caracteres")
  .regex(SLUG_REGEX, "Apenas letras minúsculas, números e hífens");

export const hexColorSchema = z
  .string()
  .trim()
  .regex(HEX_COLOR_REGEX, "Hex inválido (#RRGGBB)");

export const emailSchema = z
  .string()
  .trim()
  .max(254, "E-mail muito longo")
  .pipe(z.email("E-mail inválido"));

export const safeHrefSchema = z
  .string()
  .trim()
  .min(1, "URL obrigatória")
  .max(500, "URL muito longa")
  .refine(
    (v) => (v.startsWith("/") && !v.startsWith("//")) || /^https?:\/\/\S+$/i.test(v),
    "URL deve iniciar com https://, http:// ou /",
  );

export const httpUrlSchema = z
  .string()
  .trim()
  .max(1000, "URL muito longa")
  .pipe(z.url({ protocol: /^https?$/, error: "URL deve iniciar com https:// ou http://" }));

export const isoDatetimeSchema = z.iso.datetime({ offset: true });

export const optionalIsoDatetimeSchema = z.preprocess((v) => {
  if (v === "" || v === null || v === undefined) return undefined;
  if (typeof v === "string") {
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? v : d.toISOString();
  }
  return v;
}, isoDatetimeSchema.optional());

export const cepSchema = z.string().trim().regex(/^\d{5}-?\d{3}$/, "CEP inválido");

export const formattedCepSchema = z.string().trim().regex(/^\d{5}-\d{3}$/, "CEP inválido");

export const cpfSchema = z
  .string()
  .trim()
  .max(14, "CPF inválido")
  .regex(/^(?:\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/, "CPF inválido")
  .refine(isValidCPF, "CPF inválido");

export const brPhoneSchema = z
  .string()
  .trim()
  .max(20, "Telefone inválido")
  .regex(/^[\d()\s+-]{10,20}$/, "Telefone inválido")
  .refine(isValidBRPhone, "Telefone inválido");
