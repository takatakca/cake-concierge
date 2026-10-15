/**
 * Authenticated recovery of an existing unpaid INNTIME order.
 *
 * Never create an order or recalculate its total here: the original checkout
 * is the source of truth. The customer may only reopen their own Stripe intent.
 * Stripe webhook remains the only authority for marking an order as paid.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertPaymentMatchesOrder } from "@/lib/stripe-webhook-security";
import { assertLivePaymentAllowed, isLiveStripeKey } from "@/lib/live-payment-policy";

const Input = z.object({ order_id: z.string().uuid() });

type RecoveryState = "ready" | "processing" | "unavailable" | "not_configured" | "not_payable";
type StripeIntent = {
  id: string;
  client_secret: string | null;
  status: string;
  amount: number;
  currency: string;
  metadata?: { order_id?: string };
};

function response(status: RecoveryState, clientSecret: string | null = null) {
  return { status, client_secret: clientSecret };
}

const RETRYABLE_INTENT_STATES = new Set([
  "requires_payment_method", "requires_confirmation", "requires_action",
]);
const PROCESSING_INTENT_STATES = new Set(["processing", "succeeded", "requires_capture"]);

export const resumeOrderPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => Input.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: order, error } = await supabase
      .from("orders")
      .select("id,user_id,total_cents,currency,status,stripe_payment_intent_id,delivery_quote_id")
      .eq("id", data.order_id)
      .eq("user_id", userId)
      .maybeSingle();
    if (error || !order) throw new Error("Commande inaccessible.");
    if (order.status !== "pending_payment" && order.status !== "payment_failed")
      return response("not_payable");

    if (!Number.isSafeInteger(order.total_cents) || order.total_cents <= 0 ||
        order.currency.toLowerCase() !== "cad") {
      throw new Error("Montant de commande invalide. Contactez le soutien.");
    }
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) return response("not_configured");
    if (isLiveStripeKey(key)) {
      assertLivePaymentAllowed(key, process.env.INNTIME_ENABLE_LIVE_PAYMENTS,
        { id: order.delivery_quote_id, is_test: false, order_id: order.id }, order.id);
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: quote, error: quoteError } = await supabaseAdmin
        .from("delivery_quotes")
        .select("is_test,order_id")
        .eq("id", order.delivery_quote_id!)
        .maybeSingle();
      if (quoteError) throw quoteError;
      assertLivePaymentAllowed(key, process.env.INNTIME_ENABLE_LIVE_PAYMENTS,
        quote ? { id: order.delivery_quote_id, is_test: quote.is_test, order_id: quote.order_id } : null,
        order.id);
    }

    let intent: StripeIntent;

    if (order.stripe_payment_intent_id) {
      const read = await fetch(
        `https://api.stripe.com/v1/payment_intents/${encodeURIComponent(order.stripe_payment_intent_id)}`,
        { headers: { authorization: `Bearer ${key}` } },
      );
      if (!read.ok) throw new Error("Stripe est temporairement indisponible. Réessayez.");
      intent = (await read.json()) as StripeIntent;
    } else {
      // Reissue the EXACT original Stripe request and idempotency key used by
      // prepareCheckout. If the first API call succeeded but the DB write
      // failed, Stripe returns the original intent rather than charging twice.
      const body = new URLSearchParams({
        amount: String(order.total_cents),
        currency: order.currency.toLowerCase(),
        "automatic_payment_methods[enabled]": "true",
        "metadata[order_id]": order.id,
        "metadata[user_id]": userId,
      });
      const create = await fetch("https://api.stripe.com/v1/payment_intents", {
        method: "POST",
        headers: {
          authorization: `Bearer ${key}`,
          "content-type": "application/x-www-form-urlencoded",
          "idempotency-key": `order:${order.id}`,
        },
        body,
      });
      if (!create.ok) throw new Error("Impossible de reprendre le paiement pour le moment.");
      intent = (await create.json()) as StripeIntent;
    }

    // Prevent accepting an Intent issued for a different order, amount or
    // currency, even when Stripe credentials are otherwise valid.
    assertPaymentMatchesOrder({
      id: order.id,
      total_cents: order.total_cents,
      currency: order.currency,
      stripe_payment_intent_id: order.stripe_payment_intent_id ?? intent.id,
    }, intent);

    if (!order.stripe_payment_intent_id) {
      // Two customer tabs may race to restore the same Intent. Stripe's
      // idempotency key ensures they get the same ID; compare before reuse.
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: claimed, error: claimError } = await supabaseAdmin
        .from("orders")
        .update({ stripe_payment_intent_id: intent.id })
        .eq("id", order.id)
        .eq("user_id", userId)
        .in("status", ["pending_payment", "payment_failed"])
        .is("stripe_payment_intent_id", null)
        .select("id");
      if (claimError) throw new Error("Impossible de réassocier le paiement à la commande.");
      if (!claimed?.length) {
        const { data: current, error: currentError } = await supabaseAdmin
          .from("orders")
          .select("stripe_payment_intent_id,status")
          .eq("id", order.id)
          .eq("user_id", userId)
          .maybeSingle();
        if (currentError || !current ||
            !["pending_payment", "payment_failed"].includes(current.status) ||
            current.stripe_payment_intent_id !== intent.id)
          throw new Error("Un autre paiement est déjà associé à cette commande.");
      }
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error: paymentError } = await supabaseAdmin
      .from("payments")
      .upsert({
        order_id: order.id,
        stripe_payment_intent_id: intent.id,
        amount_cents: order.total_cents,
        currency: order.currency,
        status: intent.status,
      }, { onConflict: "stripe_payment_intent_id", ignoreDuplicates: true });
    if (paymentError) throw new Error("Impossible de vérifier le dossier de paiement.");
    // An upsert with ignoreDuplicates must not silently accept a row belonging
    // to another account or to an amount different from the fixed order total.
    const { data: savedPayment, error: savedError } = await supabaseAdmin
      .from("payments")
      .select("order_id,amount_cents,currency")
      .eq("stripe_payment_intent_id", intent.id)
      .maybeSingle();
    if (savedError || !savedPayment || savedPayment.order_id !== order.id ||
        savedPayment.amount_cents !== order.total_cents ||
        savedPayment.currency.toUpperCase() !== order.currency.toUpperCase()) {
      throw new Error("Le dossier de paiement ne correspond pas à cette commande.");
    }

    // Never re-present the Payment Element for an already successful,
    // processing, captured, or cancelled PaymentIntent.
    if (PROCESSING_INTENT_STATES.has(intent.status)) return response("processing");
    if (!RETRYABLE_INTENT_STATES.has(intent.status) || !intent.client_secret)
      return response("unavailable");
    return response("ready", intent.client_secret);
  });
