// Server-only delivery state helpers shared by webhooks and server functions.
// Keeps the provider -> internal state machine in ONE place.

export function slogDelivery(event: string, fields: Record<string, unknown>) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), scope: "delivery", event, ...fields }));
}

export async function insertDeliveryEvent(
  orderId: string,
  deliveryId: string | null,
  eventType: string,
  status: string | null,
  payload: Record<string, unknown> = {},
) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin.from("delivery_events").insert({
    order_id: orderId,
    delivery_id: deliveryId,
    event_type: eventType,
    status,
    payload: payload as never,
  });
}

/** Internal delivery status -> the order status it should drive (if legal). */
export const DELIVERY_TO_ORDER_STATUS: Record<string, string | null> = {
  quote_requested: null,
  quote_received: null,
  delivery_pending: null,
  courier_requested: "courier_requested",
  courier_assigned: "courier_assigned",
  courier_arriving: "courier_assigned",
  picked_up: "picked_up",
  in_transit: "picked_up",
  delivered: "delivered",
  failed: "failed_delivery",
  returned: "failed_delivery",
  cancelled: null,
};

/** Mirrors public.validate_order_status_transition() so we never trip the trigger. */
const ORDER_TRANSITIONS: Record<string, string[]> = {
  pending_payment: ["paid", "payment_failed", "cancelled"],
  paid: ["vendor_pending", "refunded", "cancelled"],
  vendor_pending: ["preparing", "cancelled", "refunded"],
  preparing: ["ready_for_pickup", "cancelled", "refunded"],
  ready_for_pickup: ["courier_requested", "cancelled", "refunded"],
  courier_requested: ["courier_assigned", "failed_delivery", "refunded"],
  courier_assigned: ["picked_up", "failed_delivery", "refunded"],
  picked_up: ["delivered", "failed_delivery"],
  payment_failed: ["pending_payment", "cancelled"],
};

export function canTransitionOrder(from: string, to: string) {
  if (from === to) return true;
  return (ORDER_TRANSITIONS[from] ?? []).includes(to);
}

/**
 * Apply a provider status onto our delivery + order rows.
 * Returns what actually changed (used by webhook logging and admin tooling).
 */
export async function applyDeliveryStatus(args: {
  orderId: string;
  deliveryId: string | null;
  internalStatus: string;
  patch?: Record<string, unknown>;
  raw?: unknown;
  eventType: string;
  actorId?: string | null;
}) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { orderId, deliveryId, internalStatus } = args;

  let resolvedDeliveryId = deliveryId;
  if (resolvedDeliveryId) {
    await supabaseAdmin
      .from("deliveries")
      .update({ status: internalStatus, ...(args.patch ?? {}), ...(args.raw ? { raw: args.raw as never } : {}) })
      .eq("id", resolvedDeliveryId);
  } else {
    const { data: existing } = await supabaseAdmin
      .from("deliveries")
      .select("id")
      .eq("order_id", orderId)
      .maybeSingle();
    resolvedDeliveryId = existing?.id ?? null;
    if (resolvedDeliveryId) {
      await supabaseAdmin
        .from("deliveries")
        .update({ status: internalStatus, ...(args.patch ?? {}), ...(args.raw ? { raw: args.raw as never } : {}) })
        .eq("id", resolvedDeliveryId);
    }
  }

  let orderStatusChanged: string | null = null;
  const targetOrderStatus = DELIVERY_TO_ORDER_STATUS[internalStatus] ?? null;
  if (targetOrderStatus) {
    const { data: order } = await supabaseAdmin.from("orders").select("status").eq("id", orderId).maybeSingle();
    const current = order?.status as string | undefined;
    if (current && current !== targetOrderStatus && canTransitionOrder(current, targetOrderStatus)) {
      const { error } = await supabaseAdmin
        .from("orders")
        .update({ status: targetOrderStatus as never })
        .eq("id", orderId);
      if (!error) orderStatusChanged = targetOrderStatus;
    }
  }

  await insertDeliveryEvent(orderId, resolvedDeliveryId, args.eventType, internalStatus, {
    order_status: orderStatusChanged,
    actor_id: args.actorId ?? null,
  });

  slogDelivery("status.applied", {
    order_id: orderId,
    delivery_id: resolvedDeliveryId,
    delivery_status: internalStatus,
    order_status: orderStatusChanged,
  });

  return { deliveryId: resolvedDeliveryId, deliveryStatus: internalStatus, orderStatus: orderStatusChanged };
}

/** Constant-time hex compare. */
export function timingSafeEqualHex(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function hmacHex(secret: string, payload: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
