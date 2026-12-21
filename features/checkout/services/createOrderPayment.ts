/**
 * Serviço de despacho de pagamento (Cartão, PIX ou Boleto) após criação do pedido no checkout.
 */
import { NextResponse } from "next/server";
import { PaymentMethod } from "@features/checkout/consts/checkout.const";
import type { CheckoutCreateInput } from "@features/checkout/schemas/checkoutCreate.schema";
import {
  buildMpPayer,
  getNotificationUrl,
  processCardPaymentAttempt,
} from "@features/checkout/services/checkoutShared";
import { sendOrderReceivedEmail } from "@features/emails/services/sendOrderEmail.service";
import { getMpPayment } from "@shared/lib/mercadopago/server";
import { getSupabaseServer } from "@shared/lib/supabase/server";

interface DispatchOrderPaymentInput {
  orderId: string;
  orderNumber: string;
  serverTotal: number;
  serverDiscount: number;
  appliedCouponId: string | null;
  installmentsValue: number;
  payload: CheckoutCreateInput;
}

export async function dispatchOrderPayment({
  orderId,
  orderNumber,
  serverTotal,
  serverDiscount,
  appliedCouponId,
  installmentsValue,
  payload,
}: DispatchOrderPaymentInput): Promise<NextResponse> {
  const { identification, address, payment } = payload.formData;
  const payer = buildMpPayer(identification);

  if (payment.method === PaymentMethod.Card && payload.cardToken) {
    return processCardPaymentAttempt({
      orderId,
      orderNumber,
      totalCents: serverTotal,
      nextAttempt: 1,
      cardToken: payload.cardToken,
      cardPaymentMethodId: payload.cardPaymentMethodId,
      cardInstallments: installmentsValue,
      payer,
      email: identification.email,
      couponId: appliedCouponId,
      discountCents: serverDiscount,
    });
  }

  try {
    const amountBRL = serverTotal / 100;
    const description = `Serena Glasses #${orderNumber}`;
    const notificationUrl = getNotificationUrl();

    if (payment.method === PaymentMethod.PIX) {
      const mpRes = await getMpPayment().create({
        body: {
          transaction_amount: amountBRL,
          description,
          payment_method_id: "pix",
          external_reference: orderId,
          notification_url: notificationUrl,
          payer,
        },
        requestOptions: { idempotencyKey: orderId },
      });

      await getSupabaseServer()
        .from("orders")
        .update({ mp_payment_id: mpRes.id != null ? String(mpRes.id) : null })
        .eq("id", orderId);

      await sendOrderReceivedEmail({ orderNumber, name: payer.first_name, email: identification.email })
        .catch((err) => console.error("[checkout] email error:", err));

      const txData = mpRes.point_of_interaction?.transaction_data;
      return NextResponse.json({
        orderNumber,
        orderId,
        payment: {
          type: "pix",
          qrCode: txData?.qr_code ?? "",
          qrCodeBase64: txData?.qr_code_base64 ?? "",
          pixCopyPaste: txData?.qr_code ?? "",
          mpPaymentId: mpRes.id,
        },
      });
    }

    const mpRes = await getMpPayment().create({
      body: {
        transaction_amount: amountBRL,
        description,
        payment_method_id: "bolbradesco",
        external_reference: orderId,
        notification_url: notificationUrl,
        payer: {
          ...payer,
          address: {
            zip_code: address.cep.replace(/\D/g, ""),
            street_name: address.street,
            street_number: address.number,
            neighborhood: address.neighborhood,
            city: address.city,
            federal_unit: address.state,
          },
        },
      },
      requestOptions: { idempotencyKey: orderId },
    });

    await getSupabaseServer()
      .from("orders")
      .update({ mp_payment_id: mpRes.id != null ? String(mpRes.id) : null })
      .eq("id", orderId);

    await sendOrderReceivedEmail({ orderNumber, name: payer.first_name, email: identification.email })
      .catch((err) => console.error("[checkout] email error:", err));

    const txDetails = mpRes.transaction_details;
    const barcode = (mpRes as { barcode?: { content: string } }).barcode?.content ?? "";
    return NextResponse.json({
      orderNumber,
      orderId,
      payment: {
        type: "boleto",
        boletoUrl: txDetails?.external_resource_url ?? "",
        barcode,
        mpPaymentId: mpRes.id,
      },
    });
  } catch (mpErr: unknown) {
    const errMsg = mpErr instanceof Error ? mpErr.message : String(mpErr);
    await getSupabaseServer()
      .from("orders")
      .update({ status: "payment_failed", payment_error: { message: errMsg } })
      .eq("id", orderId);
    return NextResponse.json({ error: "Erro ao processar pagamento. Tente novamente." }, { status: 502 });
  }
}
