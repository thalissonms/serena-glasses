/**
 * Service: sendReviewRequestEmail — gera e envia convites únicos de avaliação pós-entrega.
 *
 * Reutiliza token existente em caso de conflito por `(order_id, product_id)` e registra falhas
 * de persistência ou envio em `public.error_logs`.
 *
 * Usado em: features/orders/services/orderLifecycle.service.ts e cron de review requests.
 */
import crypto from "node:crypto";
import { getFromAddress, sendTransactionalEmail } from "@features/emails/services/resendClient";
import { buildReviewRequestEmail } from "@features/emails/templates/orderTemplates";
import { logSystemError } from "@shared/lib/errorLog";
import { getSupabaseServer } from "@shared/lib/supabase/server";

const REVIEW_TOKEN_TTL_DAYS = 14;

export async function sendReviewRequestEmail(params: {
  name: string;
  email: string;
  productName: string;
  reviewToken: string;
}): Promise<void> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "";
  const reviewUrl = `${baseUrl}/avaliar/${params.reviewToken}`;
  await sendTransactionalEmail("review-request", {
    from: getFromAddress(),
    to: params.email,
    subject: "Como foi sua experiência? Avalie seu pedido ✦ Serena Glasses",
    html: buildReviewRequestEmail({
      name: params.name,
      productName: params.productName,
      reviewUrl,
      expiresInDays: REVIEW_TOKEN_TTL_DAYS,
    }),
  });
}

export async function generateAndSendReviewRequests(orderId: string): Promise<void> {
  const supabase = getSupabaseServer();

  const { data: order } = await supabase
    .from("orders")
    .select("id, full_name, email, city, created_at")
    .eq("id", orderId)
    .single();

  if (!order) return;

  const { data: items } = await supabase
    .from("order_items")
    .select("product_id, product_name")
    .eq("order_id", orderId);

  if (!items?.length) return;

  const seen = new Set<string>();
  const products = items.filter((i) => {
    if (!i.product_id || seen.has(i.product_id)) return false;
    seen.add(i.product_id);
    return true;
  });

  const firstName = order.full_name.split(" ")[0];
  const expiresAt = new Date(Date.now() + REVIEW_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();

  for (const product of products) {
    const { data: existing } = await supabase
      .from("product_reviews")
      .select("review_token, review_submitted_at")
      .eq("order_id", orderId)
      .eq("product_id", product.product_id)
      .maybeSingle();

    if (existing?.review_submitted_at) continue;

    let reviewToken = existing?.review_token ?? null;
    if (!reviewToken) {
      const candidateToken = crypto.randomUUID();
      const { error } = await supabase.from("product_reviews").upsert(
        {
          product_id: product.product_id,
          order_id: orderId,
          author_name: firstName,
          rating: 5,
          status: "pending",
          verified: true,
          city: order.city ?? null,
          purchased_at: order.created_at,
          review_token: candidateToken,
          review_token_expires_at: expiresAt,
        },
        { onConflict: "order_id,product_id", ignoreDuplicates: true },
      );

      if (error) {
        console.error("[review-request] upsert error:", error.message);
        await logSystemError({
          source: "email/review-request",
          eventType: "email_error",
          severity: "error",
          message: "Falha ao criar convite de avaliação no banco",
          error,
          context: { orderId, productId: product.product_id },
        });
        continue;
      }

      const { data: stored } = await supabase
        .from("product_reviews")
        .select("review_token")
        .eq("order_id", orderId)
        .eq("product_id", product.product_id)
        .maybeSingle();

      reviewToken = stored?.review_token ?? candidateToken;
    }

    await sendReviewRequestEmail({
      name: firstName,
      email: order.email,
      productName: product.product_name,
      reviewToken,
    }).catch(async (err) => {
      console.error("[review-request] email error:", err);
      await logSystemError({
        source: "email/review-request",
        eventType: "email_error",
        severity: "error",
        message: "Falha ao disparar e-mail de convite de avaliação",
        error: err,
        context: { orderId, productId: product.product_id },
      });
    });
  }
}
