// Stripe webhook receiver. Signature-verified, idempotent, audit-logged.
// Public endpoint (bypasses Lovable auth). Test mode by default.
import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { assertPaymentMatchesOrder, verifyStripeSignature } from "@/lib/stripe-webhook-security";

function slog(event: string, fields: Record<string, unknown>) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), scope: "stripe_webhook", event, ...fields }));
}

export const Route = createFileRoute("/api/public/webhooks/stripe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env.STRIPE_WEBHOOK_SECRET;
        if (!secret) return new Response("Webhook not configured", { status: 503 });

        const signature = request.headers.get("stripe-signature");
        const raw = await request.text();
        if (!signature || !(await verifyStripeSignature(raw, signature, secret))) {
          slog("rejected", { reason: "invalid signature" });
          return new Response("Invalid signature", { status: 400 });
        }

        let event: any;
        try {
          event = JSON.parse(raw);
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }
        if (!event || typeof event.id !== "string" || !event.id.startsWith("evt_") ||
            typeof event.type !== "string" || !event.data || !event.data.object) {
          return new Response("Invalid Stripe event", { status: 400 });
        }

        try {
          // The database grants a unique, short-lived lease in ONE atomic
          // INSERT ... ON CONFLICT statement. The previous read-then-write
          // process let concurrent retries both apply payment side effects.
          const possibleOrderId = event.data.object.metadata?.order_id;
          const relatedOrderId = typeof possibleOrderId === "string" &&
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(possibleOrderId)
            ? possibleOrderId : null;
          const { data: claims, error: claimError } = await supabaseAdmin
            .rpc("claim_stripe_webhook_event", {
              p_event_id: event.id,
              p_event_type: event.type,
              p_payload: event,
              p_related_order_id: relatedOrderId,
            });
          if (claimError) throw claimError;
          const claim = claims?.[0];
          if (!claim) throw new Error("Stripe webhook audit did not return a claim");
          if (claim.claim_status === "processed") return new Response("ok (duplicate)");
          if (claim.claim_status === "busy") {
            // Stripe retries on 503; do not acknowledge an event while another
            // worker might still be applying its DB effects.
            return new Response("Webhook processing in progress", { status: 503 });
          }
          if (claim.claim_status !== "claimed" || !claim.audit_id || !claim.claim_token) {
            throw new Error("Invalid Stripe webhook claim state");
          }

          try {
            await processStripeEvent(event);
            const { data: completed, error: updateError } = await supabaseAdmin
              .from("webhook_events")
              .update({ status: "processed", error: null })
              .eq("id", claim.audit_id)
              .eq("processing_token", claim.claim_token)
              .eq("status", "received")
              .select("id");
            if (updateError || !completed?.length) {
              throw updateError ?? new Error("Stripe webhook lost processing lease");
            }
            return new Response("ok");
          } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            slog("processing_failed", { event_id: event.id, error: reason });
            const { data: failed, error: auditError } = await supabaseAdmin
              .from("webhook_events")
              .update({ status: "failed", error: reason.slice(0, 1000) })
              .eq("id", claim.audit_id)
              .eq("processing_token", claim.claim_token)
              .eq("status", "received")
              .select("id");
            if (auditError || !failed?.length) {
              slog("audit_failed", {
                event_id: event.id,
                error: auditError?.message ?? "Stripe webhook claim expired",
              });
            }
            return new Response("Webhook processing failed", { status: 500 });
          }
        } catch (error) {
          slog("audit_unavailable", { event_id: event.id, error: error instanceof Error ? error.message : String(error) });
          return new Response("Webhook temporarily unavailable", { status: 503 });
        }
      },
    },
  },
});

async function processStripeEvent(evt: any) {
  const obj = evt?.data?.object ?? {};
  const orderId: string | undefined = obj?.metadata?.order_id;

  switch (evt.type) {
    case "payment_intent.succeeded": {
      if (!orderId) throw new Error("PaymentIntent missing order_id metadata");
      const { data: order, error: orderError } = await supabaseAdmin
        .from("orders")
        .select("id,status,total_cents,currency,stripe_payment_intent_id")
        .eq("id", orderId)
        .single();
      if (orderError || !order) throw orderError ?? new Error("Order not found");
      assertPaymentMatchesOrder(order, obj, true);

      const { data: paymentRows, error: paymentError } = await supabaseAdmin
        .from("payments")
        .update({
          status: "succeeded",
          stripe_charge_id: obj.latest_charge ?? null,
          payment_method_type: obj.payment_method_types?.[0] ?? null,
          receipt_url: obj.charges?.data?.[0]?.receipt_url ?? null,
          raw: obj,
        })
        .eq("stripe_payment_intent_id", obj.id)
        .eq("order_id", orderId)
        .select("id");
      if (paymentError || !paymentRows?.length) throw paymentError ?? new Error("Payment record not ready");

      // A card retry can succeed after an earlier payment_failed webhook.
      // Recover through the database's allowed payment_failed -> pending_payment
      // transition before marking the now-confirmed payment paid.
      if (order.status === "payment_failed") {
        const { error: recoveryError } = await supabaseAdmin
          .from("orders")
          .update({ status: "pending_payment" })
          .eq("id", orderId)
          .eq("status", "payment_failed");
        if (recoveryError) throw recoveryError;
      }
      if (order.status === "pending_payment" || order.status === "payment_failed") {
        const { data: paidRows, error: paidError } = await supabaseAdmin
          .from("orders")
          .update({ status: "paid", paid_at: new Date().toISOString() })
          .eq("id", orderId)
          .eq("status", "pending_payment")
          .select("id");
        if (paidError) throw paidError;
        if (!paidRows?.length) return; // Another webhook advanced this same order.
      } else if (order.status !== "paid" && order.status !== "vendor_pending" &&
                 order.status !== "preparing" && order.status !== "ready_for_pickup" &&
                 order.status !== "courier_requested" && order.status !== "courier_assigned" &&
                 order.status !== "picked_up" && order.status !== "delivered") {
        throw new Error("Paid Stripe intent conflicts with order state " + order.status);
      }

      if (order.status === "pending_payment" || order.status === "payment_failed" || order.status === "paid") {
        const { error: vendorError } = await supabaseAdmin
          .from("orders")
          .update({ status: "vendor_pending" })
          .eq("id", orderId)
          .eq("status", "paid");
        if (vendorError) throw vendorError;
      }
      break;
    }
    case "payment_intent.payment_failed": {
      if (!orderId) throw new Error("PaymentIntent missing order_id metadata");
      const { data: order, error: orderError } = await supabaseAdmin
        .from("orders")
        .select("id,status,total_cents,currency,stripe_payment_intent_id")
        .eq("id", orderId)
        .single();
      if (orderError || !order) throw orderError ?? new Error("Order not found");
      assertPaymentMatchesOrder(order, obj);

      // Stripe may deliver an older failure after a later success. Never
      // downgrade a paid order (or its payment record) because of event order.
      if (order.status !== "pending_payment" && order.status !== "payment_failed") return;
      const failure = obj.last_payment_error ?? {};
      const { data: paymentRows, error: paymentError } = await supabaseAdmin
        .from("payments")
        .update({
          status: "failed", failure_code: failure.code ?? null,
          failure_message: failure.message ?? null, raw: obj,
        })
        .eq("stripe_payment_intent_id", obj.id)
        .eq("order_id", orderId)
        // A later success may have committed after we first read the order.
        // Never replace the succeeded payment state with an older failure.
        .neq("status", "succeeded")
        .select("id");
      if (paymentError) throw paymentError;
      if (!paymentRows?.length) {
        const { data: currentPayment, error: currentError } = await supabaseAdmin
          .from("payments")
          .select("status")
          .eq("stripe_payment_intent_id", obj.id)
          .eq("order_id", orderId)
          .maybeSingle();
        if (currentError) throw currentError;
        if (currentPayment?.status === "succeeded") return;
        throw new Error("Payment record missing for failed Stripe intent");
      }
      if (order.status === "pending_payment") {
        const { error: attemptError } = await supabaseAdmin.from("payment_attempts").insert({
          order_id: orderId, stripe_payment_intent_id: obj.id, status: "failed",
          amount_cents: obj.amount, failure_code: failure.code ?? null,
          failure_message: failure.message ?? null,
        });
        if (attemptError) throw attemptError;
        const { error: statusError } = await supabaseAdmin
          .from("orders")
          .update({ status: "payment_failed" })
          .eq("id", orderId)
          .eq("status", "pending_payment");
        if (statusError) throw statusError;
      }
      break;
    }
    case "charge.refunded":
    case "refund.created":
    case "refund.updated": {
      const refunds = evt.type === "charge.refunded" ? (obj.refunds?.data ?? []) : [obj];
      if (!refunds.length) throw new Error("Stripe refund event missing refund details");

      for (const refund of refunds) {
        if (typeof refund.id !== "string" || !refund.id.startsWith("re_"))
          throw new Error("Stripe refund ID invalid");

        // Charge and refund objects don't reliably inherit PaymentIntent metadata.
        // Bind to our original payment record rather than trusting a free-form order id.
        const intentId = refund.payment_intent ?? obj.payment_intent;
        const chargeId = refund.charge ?? (evt.type === "charge.refunded" ? obj.id : null);
        const paymentQuery = supabaseAdmin.from("payments")
          .select("id,order_id,amount_cents");
        const { data: payment, error: paymentError } = typeof intentId === "string"
          ? await paymentQuery.eq("stripe_payment_intent_id", intentId).maybeSingle()
          : typeof chargeId === "string"
            ? await paymentQuery.eq("stripe_charge_id", chargeId).maybeSingle()
            : { data: null, error: new Error("Missing original Stripe payment reference") };
        if (paymentError || !payment) throw paymentError ?? new Error("Refund payment record not found");
        if (orderId && orderId !== payment.order_id)
          throw new Error("Refund metadata does not match paid order");
        if (!Number.isSafeInteger(refund.amount) || refund.amount <= 0 || refund.amount > payment.amount_cents)
          throw new Error("Refund amount outside original payment");
        // Preserve the operator's justification and initiator when provider
        // events arrive after an administrative refund request. Older pending
        // webhooks must never downgrade an already successful refund.
        const { data: priorRefund, error: priorRefundError } = await supabaseAdmin
          .from("refunds")
          .select("status,reason,initiated_by")
          .eq("stripe_refund_id", refund.id)
          .maybeSingle();
        if (priorRefundError) throw priorRefundError;
        const nextRefundStatus = priorRefund?.status === "succeeded"
          ? "succeeded" : refund.status ?? "pending";
        const { error: refundError } = await supabaseAdmin.from("refunds").upsert(
          {
            stripe_refund_id: refund.id, order_id: payment.order_id, payment_id: payment.id,
            amount_cents: refund.amount, status: nextRefundStatus,
            reason: priorRefund?.reason ?? refund.reason ?? null,
            initiated_by: priorRefund?.initiated_by ?? null,
            raw: refund,
          },
          { onConflict: "stripe_refund_id" },
        );
        if (refundError) throw refundError;

        // Full, completed refunds are authoritative. Update the order only
        // when Stripe confirmed the refund and no courier hand-off has begun.
        // Partial / pending refunds remain tracked separately for manual review.
        if (refund.status === "succeeded" && refund.amount === payment.amount_cents) {
          const { data: paidOrder, error: readError } = await supabaseAdmin
            .from("orders")
            .select("id,status,total_cents")
            .eq("id", payment.order_id)
            .maybeSingle();
          if (readError || !paidOrder) throw readError ?? new Error("Refund order missing");
          if (paidOrder.total_cents !== payment.amount_cents) {
            throw new Error("Full refund does not match original order total");
          }
          if (["paid", "vendor_pending", "preparing"].includes(paidOrder.status)) {
            const { error: transitionError } = await supabaseAdmin
              .from("orders")
              .update({ status: "refunded" })
              .eq("id", paidOrder.id)
              .eq("status", paidOrder.status);
            if (transitionError) throw transitionError;
          } else if (paidOrder.status !== "refunded") {
            slog("refund_manual_reconciliation", {
              order_id: paidOrder.id, status: paidOrder.status, refund_id: refund.id,
            });
          }
        }
      }
      break;
    }
    case "charge.dispute.created":
    case "charge.dispute.updated":
    case "charge.dispute.closed": {
      const intentId = obj.payment_intent;
      const chargeId = obj.charge;
      const paymentQuery = supabaseAdmin.from("payments").select("id,order_id,amount_cents");
      const { data: payment, error: paymentError } = typeof intentId === "string"
        ? await paymentQuery.eq("stripe_payment_intent_id", intentId).maybeSingle()
        : typeof chargeId === "string"
          ? await paymentQuery.eq("stripe_charge_id", chargeId).maybeSingle()
          : { data: null, error: new Error("Missing disputed payment reference") };
      if (paymentError || !payment) throw paymentError ?? new Error("Disputed payment record not found");
      if (orderId && orderId !== payment.order_id)
        throw new Error("Dispute metadata does not match paid order");
      if (!Number.isSafeInteger(obj.amount) || obj.amount <= 0 || obj.amount > payment.amount_cents)
        throw new Error("Disputed amount outside original payment");

      const { error: disputeError } = await supabaseAdmin.from("disputes").upsert(
        {
          stripe_dispute_id: obj.id, order_id: payment.order_id, payment_id: payment.id,
          amount_cents: obj.amount, status: obj.status, reason: obj.reason,
          evidence_due_by: obj.evidence_details?.due_by
            ? new Date(obj.evidence_details.due_by * 1000).toISOString()
            : null,
          raw: obj,
        },
        { onConflict: "stripe_dispute_id" },
      );
      if (disputeError) throw disputeError;
      break;
    }
    default:
      // Unhandled event types are stored (for audit) but require no action
      break;
  }
}
