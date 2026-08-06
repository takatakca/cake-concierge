// Uber Direct webhook receiver.
// Public endpoint (bypasses site auth) — every request is signature-verified,
// replay-protected, idempotent, and fully audit-logged into webhook_events.
import { createFileRoute } from "@tanstack/react-router";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { applyDeliveryStatus, hmacHex, timingSafeEqualHex } from "@/lib/delivery-ops.server";
import { mapUberStatus } from "@/lib/delivery.server";

const REPLAY_WINDOW_SECONDS = 300;

function slog(event: string, fields: Record<string, unknown>) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), scope: "uber_webhook", event, ...fields }));
}

async function logRejected(reason: string, payload: unknown, eventId?: string | null) {
  try {
    await supabaseAdmin.from("webhook_events").insert({
      provider: "uber",
      event_id: eventId ?? null,
      event_type: null,
      payload: (payload ?? null) as never,
      signature_valid: false,
      status: "rejected",
      error: reason.slice(0, 1000),
    });
  } catch (e) {
    slog("audit_log_failed", { error: String(e) });
  }
}

export const Route = createFileRoute("/api/public/webhooks/uber")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["UBER_WEBHOOK_SECRET"];
        const raw = await request.text();

        // Integration not configured: never crash, never process, be explicit.
        if (!secret) {
          slog("not_configured", {});
          await logRejected("UBER_WEBHOOK_SECRET not configured", null);
          return new Response(JSON.stringify({ ok: false, configured: false }), {
            status: 503,
            headers: { "content-type": "application/json" },
          });
        }

        const signature =
          request.headers.get("x-uber-signature") ??
          request.headers.get("x-postmates-signature") ??
          request.headers.get("x-postmate-signature");

        if (!signature) {
          await logRejected("missing signature header", null);
          return new Response("Missing signature", { status: 400 });
        }

        const expected = await hmacHex(secret, raw);
        if (!timingSafeEqualHex(expected, signature.trim().toLowerCase())) {
          await logRejected("invalid signature", null);
          slog("invalid_signature", {});
          return new Response("Invalid signature", { status: 401 });
        }

        let evt: Record<string, any>;
        try {
          evt = JSON.parse(raw);
        } catch {
          await logRejected("invalid json", null);
          return new Response("Invalid JSON", { status: 400 });
        }

        // Replay protection — reject stale events outside the window.
        const tsHeader = request.headers.get("x-uber-timestamp");
        const tsSeconds = Number(tsHeader ?? evt?.created ?? NaN);
        if (Number.isFinite(tsSeconds)) {
          const seconds = tsSeconds > 1e12 ? tsSeconds / 1000 : tsSeconds;
          if (Math.abs(Date.now() / 1000 - seconds) > REPLAY_WINDOW_SECONDS) {
            await logRejected("replay window exceeded", evt, evt?.id ?? null);
            slog("replay_rejected", { delta: Math.round(Date.now() / 1000 - seconds) });
            return new Response("Stale event", { status: 400 });
          }
        }

        const eventId: string | null = evt?.id ?? evt?.event_id ?? null;
        const eventType: string | null = evt?.kind ?? evt?.event_type ?? evt?.status ?? "delivery.status";

        // Idempotency — an event we already settled returns 200 without re-applying.
        if (eventId) {
          const { data: prior } = await supabaseAdmin
            .from("webhook_events")
            .select("id,status")
            .eq("provider", "uber")
            .eq("event_id", eventId)
            .order("created_at", { ascending: false })
            .limit(1);
          const priorStatus = prior?.[0]?.status;
          if (priorStatus === "processed" || priorStatus === "ignored") {
            slog("duplicate", { event_id: eventId, prior_status: priorStatus });
            return new Response(JSON.stringify({ ok: true, duplicate: true }), {
              status: 200,
              headers: { "content-type": "application/json" },
            });
          }
        }


        const providerDeliveryId: string | null =
          evt?.delivery_id ?? evt?.data?.id ?? evt?.id ?? null;

        // Resolve our delivery row from the provider id.
        const { data: delivery } = providerDeliveryId
          ? await supabaseAdmin
              .from("deliveries")
              .select("id,order_id,status")
              .eq("uber_delivery_id", providerDeliveryId)
              .maybeSingle()
          : { data: null };

        const { data: logged, error: logErr } = await supabaseAdmin
          .from("webhook_events")
          .insert({
            provider: "uber",
            event_id: eventId,
            event_type: eventType,
            payload: evt as never,
            signature_valid: true,
            status: "received",
            related_order_id: delivery?.order_id ?? null,
          })
          .select("id")
          .maybeSingle();

        // A unique-constraint collision here means a concurrent duplicate delivery
        // of the same event — acknowledge it instead of retrying.
        if (logErr && eventId) {
          slog("duplicate_insert", { event_id: eventId, error: logErr.message });
          return new Response(JSON.stringify({ ok: true, duplicate: true }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        }
        const auditId = logged?.id ?? null;


        try {
          if (!delivery) {
            await supabaseAdmin
              .from("webhook_events")
              .update({ status: "ignored", error: "no matching delivery for provider id" })
              .eq("id", auditId ?? "");
            slog("unmatched_delivery", { provider_delivery_id: providerDeliveryId });
            // 200 so the provider does not retry forever on unknown deliveries.
            return new Response(JSON.stringify({ ok: true, matched: false }), {
              status: 200,
              headers: { "content-type": "application/json" },
            });
          }

          const providerStatus: string | undefined = evt?.status ?? evt?.data?.status;
          const internal = mapUberStatus(providerStatus);

          await applyDeliveryStatus({
            orderId: delivery.order_id,
            deliveryId: delivery.id,
            internalStatus: internal,
            eventType: `uber.${eventType ?? "status"}`,
            raw: evt,
            patch: {
              courier_name: evt?.courier?.name ?? evt?.data?.courier?.name ?? undefined,
              courier_phone: evt?.courier?.phone_number ?? evt?.data?.courier?.phone_number ?? undefined,
              tracking_url: evt?.tracking_url ?? evt?.data?.tracking_url ?? undefined,
              eta: evt?.dropoff_eta ?? evt?.data?.dropoff_eta ?? undefined,
              ...(internal === "failed" || internal === "returned"
                ? { failure_reason: String(evt?.undeliverable_reason ?? providerStatus ?? "failed").slice(0, 300) }
                : {}),
            },
          });

          await supabaseAdmin.from("webhook_events").update({ status: "processed" }).eq("id", auditId ?? "");
          slog("processed", { event_id: eventId, order_id: delivery.order_id, status: internal });
          return new Response(JSON.stringify({ ok: true }), {
            status: 200,
            headers: { "content-type": "application/json" },
          });
        } catch (e: any) {
          const message = String(e?.message ?? e).slice(0, 1000);
          slog("processing_error", { event_id: eventId, error: message });
          await supabaseAdmin.from("webhook_events").update({ status: "failed", error: message }).eq("id", auditId ?? "");
          // 500 asks the provider to retry; idempotency makes the retry safe.
          return new Response("Processing error", { status: 500 });
        }
      },
    },
  },
});
