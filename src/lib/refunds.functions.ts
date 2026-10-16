/**
 * Administrative, auditable, FULL Stripe refunds only.
 *
 * Live Stripe refunds require separate, explicit approval in the deployment
 * environment. Test-mode refunds are allowed to exercise the integration.
 * This intentionally does not attempt a merchant-side cancellation: a charge
 * can only be marked refunded after Stripe confirms success.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertFullRefundEligible, assertRefundProviderResponse } from "@/lib/refund-policy";
import { isLiveStripeKey } from "@/lib/live-payment-policy";

const Request = z.object({
  order_id: z.string().uuid(),
  reason: z.string().trim().min(8).max(240),
});

export const adminRefundOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => Request.parse(value))
  .handler(async ({ data, context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase
      .rpc("has_any_role", {
        _user_id: context.userId,
        _roles: ["admin", "super_admin"],
      });
    if (roleError || isAdmin !== true) throw new Error("Accès réservé aux administrateurs.");

    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("Stripe n'est pas configuré.");
    if (isLiveStripeKey(key) && process.env.INNTIME_ENABLE_LIVE_REFUNDS !== "true") {
      throw new Error("Remboursements Stripe réels non activés.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("id,status,total_cents,currency,paid_at,stripe_payment_intent_id")
      .eq("id", data.order_id)
      .maybeSingle();
    if (orderError || !order) throw new Error("Commande introuvable.");

    const [paymentResult, deliveryResult, refundResult] = await Promise.all([
      supabaseAdmin.from("payments")
        .select("id,order_id,amount_cents,currency,status,stripe_payment_intent_id")
        .eq("order_id", order.id)
        .eq("stripe_payment_intent_id", order.stripe_payment_intent_id ?? "")
        .maybeSingle(),
      supabaseAdmin.from("deliveries")
        .select("id")
        .eq("order_id", order.id)
        .limit(1),
      supabaseAdmin.from("refunds")
        .select("id,status")
        .eq("order_id", order.id)
        .limit(1),
    ]);
    if (paymentResult.error || deliveryResult.error || refundResult.error) {
      throw new Error("Impossible de vérifier l'état du paiement et de la livraison.");
    }
    const payment = paymentResult.data;
    assertFullRefundEligible(
      order,
      payment,
      (deliveryResult.data?.length ?? 0) > 0,
      (refundResult.data?.length ?? 0) > 0,
    );

    // One idempotency key per original order and full refund amount, even if
    // the server crashes after Stripe processes the request but before saving
    // the refund to Supabase. No dynamic key or second charge can be generated.
    const intentId = order.stripe_payment_intent_id!;
    const body = new URLSearchParams({
      payment_intent: intentId,
      amount: String(order.total_cents),
      reason: "requested_by_customer",
      "metadata[order_id]": order.id,
    });
    const stripe = await fetch("https://api.stripe.com/v1/refunds", {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/x-www-form-urlencoded",
        "idempotency-key": `inntime:full-refund:${order.id}`,
      },
      body,
    });
    if (!stripe.ok) {
      // Do not log card data or provider payloads. If Stripe received an earlier
      // call, an operator should reconcile by order/PaymentIntent before retry.
      console.error(JSON.stringify({
        scope: "stripe_refund", event: "provider_failed",
        order_id: order.id, status: stripe.status,
      }));
      throw new Error("Stripe a refusé le remboursement. Vérifiez le dossier avant de réessayer.");
    }

    const refund = (await stripe.json()) as {
      id: string; amount: number; status: string;
      payment_intent: string | null; reason?: string | null;
    };
    assertRefundProviderResponse(refund, intentId, order.total_cents);

    const { error: persistError } = await supabaseAdmin.from("refunds").upsert({
      stripe_refund_id: refund.id,
      payment_id: payment!.id,
      order_id: order.id,
      amount_cents: refund.amount,
      status: refund.status,
      reason: data.reason,
      initiated_by: context.userId,
      raw: JSON.parse(JSON.stringify(refund)),
    }, { onConflict: "stripe_refund_id" });
    if (persistError) {
      console.error(JSON.stringify({
        scope: "stripe_refund", event: "persist_failed",
        order_id: order.id, refund_id: refund.id, code: persistError.code,
      }));
      throw new Error("Stripe a reçu le remboursement, mais le journal local doit être rapproché.");
    }

    if (refund.status === "succeeded") {
      const { data: updated, error: statusError } = await supabaseAdmin
        .from("orders")
        .update({ status: "refunded" })
        .eq("id", order.id)
        .eq("status", order.status)
        .select("id");
      if (statusError) {
        throw new Error("Remboursement confirmé par Stripe ; mise à jour de commande à vérifier.");
      }
      if (!updated?.length) {
        const { data: current, error: currentError } = await supabaseAdmin
          .from("orders").select("status").eq("id", order.id).maybeSingle();
        if (currentError || current?.status !== "refunded") {
          throw new Error("Remboursement confirmé par Stripe ; état de commande à rapprocher.");
        }
      }
    }

    return { refund_id: refund.id, status: refund.status, order_id: order.id };
  });
