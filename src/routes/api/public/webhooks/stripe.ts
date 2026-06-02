// Stripe webhook receiver. Signature-verified, idempotent, audit-logged.
// Public endpoint (bypasses Lovable auth). Test mode by default.
import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

function slog(event: string, fields: Record<string, unknown>) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), scope: "stripe_webhook", event, ...fields }));
}

export const Route = createFileRoute("/api/public/webhooks/stripe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env.STRIPE_WEBHOOK_SECRET;
        if (!secret) {
          return new Response("Webhook secret not configured", { status: 503 });
        }

        const sigHeader = request.headers.get("stripe-signature");
        const raw = await request.text();

        if (!sigHeader) {
          await logEvent({ provider: "stripe", payload: null, signature_valid: false, status: "rejected", error: "missing signature" });
          return new Response("Missing signature", { status: 400 });
        }

        const valid = await verifyStripeSignature(raw, sigHeader, secret);
        if (!valid) {
          await logEvent({ provider: "stripe", payload: null, signature_valid: false, status: "rejected", error: "invalid signature" });
          return new Response("Invalid signature", { status: 400 });
        }

        let evt: any;
        try {
          evt = JSON.parse(raw);
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }

        // Idempotency: skip if already processed
        const { data: existing } = await supabaseAdmin
          .from("webhook_events")
          .select("id,status")
          .eq("provider", "stripe")
          .eq("event_id", evt.id)
          .maybeSingle();

        if (existing?.status === "processed") {
          return new Response("ok (dup)", { status: 200 });
        }

        const orderId: string | undefined =
          evt?.data?.object?.metadata?.order_id ?? undefined;

        const { data: logged } = await supabaseAdmin
          .from("webhook_events")
          .insert({
            provider: "stripe",
            event_id: evt.id,
            event_type: evt.type,
            payload: evt,
            signature_valid: true,
            status: "received",
            related_order_id: orderId ?? null,
          })
          .select("id")
          .single();

        try {
          await processStripeEvent(evt);
          await supabaseAdmin
            .from("webhook_events")
            .update({ status: "processed" })
            .eq("id", logged!.id);
        } catch (e: any) {
          await supabaseAdmin
            .from("webhook_events")
            .update({ status: "failed", error: String(e?.message ?? e).slice(0, 1000) })
            .eq("id", logged!.id);
          return new Response("Processing error", { status: 500 });
        }

        return new Response("ok", { status: 200 });
      },
    },
  },
});

async function logEvent(row: {
  provider: string;
  payload: any;
  signature_valid: boolean;
  status: string;
  error?: string;
}) {
  await supabaseAdmin.from("webhook_events").insert(row);
}

// Stripe v1 signature: t=...,v1=...
async function verifyStripeSignature(payload: string, header: string, secret: string): Promise<boolean> {
  const parts = Object.fromEntries(
    header.split(",").map((kv) => {
      const [k, ...v] = kv.split("=");
      return [k.trim(), v.join("=").trim()];
    }),
  );
  const t = parts["t"];
  const v1 = parts["v1"];
  if (!t || !v1) return false;

  // Reject if timestamp older than 5 minutes (replay protection)
  const ts = Number(t);
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) return false;

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`${t}.${payload}`));
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  // constant-time compare
  if (hex.length !== v1.length) return false;
  let diff = 0;
  for (let i = 0; i < hex.length; i++) diff |= hex.charCodeAt(i) ^ v1.charCodeAt(i);
  return diff === 0;
}

async function processStripeEvent(evt: any) {
  const obj = evt?.data?.object ?? {};
  const orderId: string | undefined = obj?.metadata?.order_id;

  switch (evt.type) {
    case "payment_intent.succeeded": {
      if (!orderId) return;
      await supabaseAdmin
        .from("payments")
        .update({
          status: "succeeded",
          stripe_charge_id: obj.latest_charge ?? null,
          payment_method_type: obj.payment_method_types?.[0] ?? null,
          receipt_url: obj.charges?.data?.[0]?.receipt_url ?? null,
          raw: obj,
        })
        .eq("stripe_payment_intent_id", obj.id);

      // pending_payment -> paid (state machine enforced)
      const { data: ord } = await supabaseAdmin
        .from("orders")
        .select("status")
        .eq("id", orderId)
        .single();
      if (ord?.status === "pending_payment") {
        await supabaseAdmin
          .from("orders")
          .update({ status: "paid", paid_at: new Date().toISOString() })
          .eq("id", orderId);
        // Auto-transition to vendor_pending (notify vendor)
        await supabaseAdmin.from("orders").update({ status: "vendor_pending" }).eq("id", orderId);
      }
      break;
    }
    case "payment_intent.payment_failed": {
      if (!orderId) return;
      const err = obj.last_payment_error ?? {};
      await supabaseAdmin
        .from("payments")
        .update({
          status: "failed",
          failure_code: err.code ?? null,
          failure_message: err.message ?? null,
          raw: obj,
        })
        .eq("stripe_payment_intent_id", obj.id);
      await supabaseAdmin.from("payment_attempts").insert({
        order_id: orderId,
        stripe_payment_intent_id: obj.id,
        status: "failed",
        amount_cents: obj.amount ?? 0,
        failure_code: err.code ?? null,
        failure_message: err.message ?? null,
      });
      await supabaseAdmin
        .from("orders")
        .update({ status: "payment_failed" })
        .eq("id", orderId)
        .eq("status", "pending_payment");
      break;
    }
    case "charge.refunded":
    case "refund.created":
    case "refund.updated": {
      const refund = evt.type === "charge.refunded" ? obj.refunds?.data?.[0] : obj;
      if (!refund) return;
      if (orderId) {
        await supabaseAdmin.from("refunds").upsert(
          {
            stripe_refund_id: refund.id,
            order_id: orderId,
            amount_cents: refund.amount,
            status: refund.status,
            reason: refund.reason,
            raw: refund,
          },
          { onConflict: "stripe_refund_id" },
        );
      }
      break;
    }
    case "charge.dispute.created":
    case "charge.dispute.updated":
    case "charge.dispute.closed": {
      await supabaseAdmin.from("disputes").upsert(
        {
          stripe_dispute_id: obj.id,
          order_id: orderId ?? null,
          amount_cents: obj.amount,
          status: obj.status,
          reason: obj.reason,
          evidence_due_by: obj.evidence_details?.due_by
            ? new Date(obj.evidence_details.due_by * 1000).toISOString()
            : null,
          raw: obj,
        },
        { onConflict: "stripe_dispute_id" },
      );
      break;
    }
    default:
      // Unhandled event types are stored (for audit) but require no action
      break;
  }
}
