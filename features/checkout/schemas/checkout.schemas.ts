/**
 * Schema: checkout — validadores Zod v4 localizados do formulário multi-etapa do checkout.
 *
 * Reutiliza primitivos BR (CPF, telefone, CEP, UF) e valida validade de mês/ano do cartão.
 *
 * Usado em: CheckoutFormProvider, checkout.types.
 */
import type { TFunction } from "i18next";
import { z } from "zod";
import { PaymentMethod } from "@features/checkout/consts/checkout.const";
import { BrazilianState } from "@shared/location/location.const";
import {
  formattedCepSchema,
} from "@shared/schemas/primitives.schema";
import { isValidBRPhone, isValidCPF } from "@shared/utils/validators";

function isValidCardExpiry(raw: string): boolean {
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(raw.trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year > currentYear || (year === currentYear && month >= currentMonth);
}

export function buildCheckoutSchema(t: TFunction<"checkout">) {
  const identification = z.object({
    fullName: z.string().trim().min(2, t("validation.fullNameMin")).max(120),
    cpf: z
      .string()
      .trim()
      .length(14, t("validation.cpfInvalid"))
      .refine((v) => isValidCPF(v), t("validation.cpfInvalid")),
    email: z.string().trim().max(254).pipe(z.email(t("validation.emailInvalid"))),
    phone: z
      .string()
      .trim()
      .min(8, t("validation.phoneInvalid"))
      .refine((v) => isValidBRPhone(v), t("validation.phoneInvalid")),
  });

  const address = z.object({
    cep: formattedCepSchema.refine((v) => v.length === 9, t("validation.cepInvalid")),
    street: z.string().trim().min(2, t("validation.streetRequired")).max(200),
    number: z.string().trim().min(1, t("validation.numberRequired")).max(30),
    complement: z.string().trim().max(120).optional(),
    neighborhood: z.string().trim().min(2, t("validation.neighborhoodRequired")).max(120),
    city: z.string().trim().min(2, t("validation.cityRequired")).max(120),
    state: z.enum(BrazilianState, { message: t("validation.stateRequired") }),
  });

  const payment = z
    .object({
      method: z.enum(PaymentMethod),
      cardNumber: z.string().optional(),
      cardName: z.string().optional(),
      cardExpiry: z.string().optional(),
      cardCvv: z.string().optional(),
      installments: z.string().optional(),
    })
    .superRefine((d, ctx) => {
      if (d.method !== PaymentMethod.Card) return;
      const num = (d.cardNumber ?? "").replace(/\s/g, "");
      if (num.length < 13 || !/^\d{13,19}$/.test(num)) {
        ctx.addIssue({ code: "custom", path: ["cardNumber"], message: t("validation.cardNumberInvalid") });
      }
      if (!(d.cardName ?? "").trim()) {
        ctx.addIssue({ code: "custom", path: ["cardName"], message: t("validation.cardNameRequired") });
      }
      if (!isValidCardExpiry(d.cardExpiry ?? "")) {
        ctx.addIssue({ code: "custom", path: ["cardExpiry"], message: t("validation.cardExpiryInvalid") });
      }
      const cvv = (d.cardCvv ?? "").trim();
      if (!/^\d{3,4}$/.test(cvv)) {
        ctx.addIssue({ code: "custom", path: ["cardCvv"], message: t("validation.cardCvvInvalid") });
      }
    });

  return z.object({ identification, address, payment });
}

export type CheckoutSchemaType = ReturnType<typeof buildCheckoutSchema>;
