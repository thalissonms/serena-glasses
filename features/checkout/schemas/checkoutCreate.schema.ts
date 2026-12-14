/**
 * Schema: checkoutCreate — validador Zod v4 para criação server-side do pedido (`POST /api/checkout`).
 *
 * Reutiliza primitivos GUID, CPF, CEP, telefone BR, e-mail e UFs canônicas.
 *
 * Usado em: src/app/api/checkout/route.ts.
 */
import { z } from "zod";
import { PaymentMethod } from "@features/checkout/consts/checkout.const";
import { BrazilianState } from "@shared/location/location.const";
import {
  brPhoneSchema,
  cpfSchema,
  dbIdSchema,
  emailSchema,
  formattedCepSchema,
} from "@shared/schemas/primitives.schema";

export const checkoutCreateSchema = z.object({
  orderId: dbIdSchema.optional(),
  formData: z.object({
    identification: z.object({
      fullName: z
        .string()
        .trim()
        .min(2)
        .max(120)
        .refine((v) => !/[<>]/.test(v), "Nome inválido"),
      cpf: cpfSchema,
      email: emailSchema,
      phone: brPhoneSchema,
    }),
    address: z.object({
      cep: formattedCepSchema,
      street: z.string().trim().min(2).max(200),
      number: z.string().trim().min(1).max(30),
      complement: z.string().trim().max(120).optional(),
      neighborhood: z.string().trim().min(2).max(120),
      city: z.string().trim().min(2).max(120),
      state: z.enum(BrazilianState),
    }),
    payment: z.object({
      method: z.enum(PaymentMethod),
      installments: z.string().optional(),
    }),
  }),
  items: z
    .array(
      z.object({
        variantId: dbIdSchema,
        productId: dbIdSchema,
        name: z.string().trim().min(1).max(200),
        price: z.number().positive(),
        quantity: z.number().int().min(1).max(20),
        image: z.string().max(1000),
        color: z.object({ name: z.string().trim().max(80), hex: z.string().trim().max(20) }),
        slug: z.string().trim().max(200),
      }),
    )
    .min(1)
    .max(50),
  couponCode: z.string().trim().max(40).nullable().optional(),
  anonymousId: z.string().trim().max(120).optional(),
  shippingServiceId: z.number().int().positive(),
  shippingServiceName: z.string().trim().min(1).max(120),
  shippingPrice: z.number().int().min(0),
  cardToken: z.string().optional(),
  cardPaymentMethodId: z.string().max(40).optional(),
  cardInstallments: z.number().int().min(1).max(12).optional(),
});

export type CheckoutCreateInput = z.infer<typeof checkoutCreateSchema>;
