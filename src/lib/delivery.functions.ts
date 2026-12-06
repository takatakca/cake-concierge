// Delivery orchestration: quotes, delivery creation (feature-flagged), tracking.
// All money and ETA values are computed server-side; the client never supplies a fee.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { hasBakeryOperatorPermission } from "@/lib/vendor-authorization";
import { canVendorManuallyUpdateDelivery } from "@/lib/vendor-delivery-policy";
import { assertSimulationAllowed } from "@/lib/simulation-policy";
import { AddressSchema, CAKE_COURIER_INSTRUCTIONS, formatAddress } from "@/lib/delivery";

const QUOTE_TTL_MINUTES = 10;

function slog(event: string, fields: Record<string, unknown>) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), scope: "delivery", event, ...fields }));
}

const QuoteInput = z.object({
  bakery_id: z.string().uuid(),
  order_value_cents: z.number().int().min(0).max(5_000_000),
  requested_at: z.string().datetime().nullable().optional(),
  address: AddressSchema,
});

export type DeliveryQuoteResult = {
  quote_id: string;
  provider: string;
  provider_quote_id: string | null;
  is_test: boolean;
  fee_cents: number;
  currency: string;
  pickup_eta: string | null;
  dropoff_eta: string | null;
  expires_at: string;
  pickup_address: string;
  dropoff_address: string;
  note: string | null;
};

export const getDeliveryQuote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => QuoteInput.parse(input))
  .handler(async ({ data, context }): Promise<DeliveryQuoteResult> => {
    const { supabase, userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { readUberCreds, uberFetch, uberDispatchEnabled } = await import("@/lib/delivery.server");

    const { data: bakery, error: bErr } = await supabase
      .from("bakeries")
      .select("id,name,active,prep_minutes,pickup_address,area")
      .eq("id", data.bakery_id)
      .single();
    if (bErr || !bakery || !bakery.active) throw new Error("Bakery unavailable");

    const { data: cfg } = await supabaseAdmin
      .from("platform_config")
      .select("delivery_fee_default_cents,delivery_base_cents,delivery_per_km_cents")
      .eq("id", "default")
      .maybeSingle();

    const pickupAddress = bakery.pickup_address ?? `${bakery.name}, ${bakery.area ?? "Montréal"}, QC, CA`;
    const dropoffAddress = formatAddress(data.address);
    const prepMinutes = bakery.prep_minutes ?? 90;
    const base = new Date(data.requested_at ? Date.parse(data.requested_at) : Date.now());
    const pickupEta = new Date(base.getTime() + prepMinutes * 60_000);

    const creds = readUberCreds();
    const liveCourierEnabled = !!creds && uberDispatchEnabled();

    if (!liveCourierEnabled) {
      // Never invent a courier rate in LIVE/production. Only opt-in
      // development sessions may create explicitly labelled simulated quotes.
      assertSimulationAllowed(
        process.env.INNTIME_ALLOW_SIMULATED_FULFILLMENT,
        process.env.NODE_ENV,
      );
      const estimatedKm = 5;
      const fee =
        (cfg?.delivery_base_cents ?? 500) + (cfg?.delivery_per_km_cents ?? 150) * estimatedKm ||
        cfg?.delivery_fee_default_cents ||
        850;
      const dropoffEta = new Date(pickupEta.getTime() + 35 * 60_000);
      const row = await insertQuote({
        supabaseAdmin,
        order_id: null,
        user_id: userId,
        bakery_id: bakery.id,
        provider: "test",
        provider_quote_id: null,
        is_test: true,
        pickup_address: pickupAddress,
        dropoff_address: dropoffAddress,
        order_value_cents: data.order_value_cents,
        fee_cents: fee,
        pickup_eta: pickupEta.toISOString(),
        dropoff_eta: dropoffEta.toISOString(),
        raw: { mode: "test", reason: creds ? "UBER_DIRECT dispatch disabled" : "UBER_DIRECT credentials not configured", estimated_km: estimatedKm },
      });
      slog("quote.test", { user_id: userId, bakery_id: bakery.id, fee_cents: fee });
      return {
        ...row,
        note: "Estimation de test — Uber Direct n'est pas encore configuré.",
      };
    }

    const payload = {
      pickup_address: pickupAddress,
      dropoff_address: dropoffAddress,
      pickup_ready_dt: pickupEta.toISOString(),
      pickup_deadline_dt: new Date(pickupEta.getTime() + 30 * 60_000).toISOString(),
      manifest_total_value: data.order_value_cents,
    };

    const quote = (await uberFetch(creds, "/delivery_quotes", {
      method: "POST",
      body: JSON.stringify(payload),
    })) as { id?: string; fee?: number; currency?: string; dropoff_eta?: string; pickup_duration?: number };

    const dropoffEta = quote.dropoff_eta
      ? new Date(quote.dropoff_eta).toISOString()
      : new Date(pickupEta.getTime() + 35 * 60_000).toISOString();

    const row = await insertQuote({
      supabaseAdmin,
      order_id: null,
      user_id: userId,
      bakery_id: bakery.id,
      provider: "uber_direct",
      provider_quote_id: quote.id ?? null,
      is_test: false,
      pickup_address: pickupAddress,
      dropoff_address: dropoffAddress,
      order_value_cents: data.order_value_cents,
      fee_cents: quote.fee ?? cfg?.delivery_fee_default_cents ?? 850,
      pickup_eta: pickupEta.toISOString(),
      dropoff_eta: dropoffEta,
      raw: quote as Record<string, unknown>,
    });
    slog("quote.uber", { user_id: userId, bakery_id: bakery.id, fee_cents: row.fee_cents });
    return { ...row, note: null };
  });

async function insertQuote(args: {
  supabaseAdmin: any;
  order_id: string | null;
  user_id: string;
  bakery_id: string;
  provider: string;
  provider_quote_id: string | null;
  is_test: boolean;
  pickup_address: string;
  dropoff_address: string;
  order_value_cents: number;
  fee_cents: number;
  pickup_eta: string;
  dropoff_eta: string;
  raw: Record<string, unknown>;
}): Promise<Omit<DeliveryQuoteResult, "note">> {
  const expires_at = new Date(Date.now() + QUOTE_TTL_MINUTES * 60_000).toISOString();
  const { supabaseAdmin, ...rest } = args;
  const { data, error } = await supabaseAdmin
    .from("delivery_quotes")
    .insert({ ...rest, currency: "CAD", expires_at })
    .select("id,provider,provider_quote_id,is_test,fee_cents,currency,pickup_eta,dropoff_eta,expires_at,pickup_address,dropoff_address")
    .single();
  if (error) throw new Error(error.message);
  return {
    quote_id: data.id,
    provider: data.provider,
    provider_quote_id: data.provider_quote_id,
    is_test: data.is_test,
    fee_cents: data.fee_cents,
    currency: data.currency,
    pickup_eta: data.pickup_eta,
    dropoff_eta: data.dropoff_eta,
    expires_at: data.expires_at,
    pickup_address: data.pickup_address,
    dropoff_address: data.dropoff_address,
  };
}

/* ------------------------------------------------------------------ */
/* Delivery creation (dispatch gated by ENABLE_UBER_DIRECT)            */
/* ------------------------------------------------------------------ */

/**
 * A customer's right to read their own order is not permission to modify the
 * vendor workflow or purchase a courier. Authorize the bakery owner or a
 * trusted platform administrator using the caller's RLS-scoped session.
 */
async function assertBakeryOperator(context: { supabase: any; userId: string }, bakeryId: string) {
  const [bakeryResult, roleResult, staffResult] = await Promise.all([
    context.supabase.from("bakeries")
      .select("owner_id")
      .eq("id", bakeryId)
      .maybeSingle(),
    context.supabase.rpc("has_any_role", {
      _user_id: context.userId,
      _roles: ["admin", "super_admin"],
    }),
    // The authenticated user's RLS policy permits only their own staff
    // membership (or an admin/owner). A client-supplied bakeryId is not proof.
    context.supabase.from("bakery_staff")
      .select("id")
      .eq("bakery_id", bakeryId)
      .eq("user_id", context.userId)
      .limit(1)
      .maybeSingle(),
  ]);
  const ownerId = !bakeryResult.error ? bakeryResult.data?.owner_id : null;
  const isAdmin = !roleResult.error && roleResult.data === true;
  const isStaff = !staffResult.error && !!staffResult.data?.id;
  if (!hasBakeryOperatorPermission(ownerId, context.userId, isAdmin, isStaff)) {
    throw new Error("Accès réservé au personnel autorisé de la pâtisserie.");
  }
}

export const createDelivery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ order_id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    // RLS: only the customer, the bakery owner or an admin can read this order.
    const { data: order, error } = await supabase
      .from("orders")
      .select("id,status,bakery_id,delivery_address,customer_name,customer_phone,delivery_notes,total_cents,delivery_quote_id")
      .eq("id", data.order_id)
      .single();
    if (error || !order) throw new Error("Commande introuvable");
    await assertBakeryOperator(context as never, order.bakery_id);
    return runCreateDelivery(order, userId);
  });

export async function runCreateDelivery(
  order: {
    id: string;
    status: string;
    bakery_id: string;
    delivery_address: string | null;
    customer_name: string | null;
    customer_phone: string | null;
    delivery_notes: string | null;
    delivery_quote_id?: string | null;
  },
  actorId: string | null,
) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { readUberCreds, uberDispatchEnabled, uberFetch, mapUberStatus } = await import("@/lib/delivery.server");

  if (order.status !== "ready_for_pickup") {
    throw new Error("La commande doit être prête pour ramassage avant d'appeler un coursier.");
  }

  // Before ANY Uber request, read the actual current payment/fulfillment
  // state. A stale vendor page or queued task cannot dispatch a refunded order.
  const [{ data: latest, error: latestError }, { data: refundRows, error: refundError }] = await Promise.all([
    supabaseAdmin.from("orders")
      .select("status,paid_at")
      .eq("id", order.id)
      .maybeSingle(),
    supabaseAdmin.from("refunds")
      .select("id")
      .eq("order_id", order.id)
      .limit(1),
  ]);
  if (latestError || refundError || !latest) {
    throw new Error("Impossible de vérifier le paiement avant la livraison.");
  }
  if (latest.status !== "ready_for_pickup" || !latest.paid_at || refundRows?.length) {
    throw new Error("Livraison bloquée : commande non confirmée ou remboursement en cours.");
  }

  // Idempotency — one delivery row per order (also enforced by a unique index).
  const { data: existing } = await supabaseAdmin
    .from("deliveries")
    .select("*")
    .eq("order_id", order.id)
    .maybeSingle();
  if (existing) {
    slog("delivery.duplicate_prevented", { order_id: order.id });
    return { delivery: existing, created: false, dispatched: !!existing.uber_delivery_id };
  }

  const creds = readUberCreds();
  const enabled = uberDispatchEnabled() && !!creds;
  // In production there must be a real courier; never create synthetic
  // tracking records or pretend an unconfigured provider accepted a booking.
  if (!enabled) {
    assertSimulationAllowed(
      process.env.INNTIME_ALLOW_SIMULATED_FULFILLMENT,
      process.env.NODE_ENV,
    );
  }

  const { data: bakery } = await supabaseAdmin
    .from("bakeries")
    .select("name,pickup_address,area")
    .eq("id", order.bakery_id)
    .maybeSingle();

  const baseRow = {
    order_id: order.id,
    provider: enabled ? "uber_direct" : "test",
    is_test: !enabled,
    quote_id: order.delivery_quote_id ?? null,
    // Reserve the unique order row BEFORE any Uber API request.
    status: "delivery_pending",
    courier_instructions: CAKE_COURIER_INSTRUCTIONS,
  };

  if (!enabled) {
    const { data: created, error: insErr } = await supabaseAdmin
      .from("deliveries")
      .insert(baseRow)
      .select("*")
      .single();
    if (insErr) throw new Error(insErr.message);
    await logDeliveryEvent(order.id, created.id, "delivery.created_test", "delivery_pending", {
      reason: creds ? "ENABLE_UBER_DIRECT=false" : "credentials missing",
      actor_id: actorId,
    });
    slog("delivery.created_test", { order_id: order.id });
    return { delivery: created, created: true, dispatched: false };
  }

  const payload = {
    pickup_address: bakery?.pickup_address ?? `${bakery?.name ?? "Bakery"}, ${bakery?.area ?? "Montréal"}, QC, CA`,
    pickup_name: bakery?.name ?? "INNTIME",
    dropoff_address: order.delivery_address,
    dropoff_name: order.customer_name ?? "Client",
    dropoff_phone_number: order.customer_phone,
    dropoff_notes: [order.delivery_notes, CAKE_COURIER_INSTRUCTIONS].filter(Boolean).join("\n"),
    pickup_notes: CAKE_COURIER_INSTRUCTIONS,
    manifest_items: [{ name: "Gâteau", quantity: 1, size: "large", must_be_upright: true }],
    quote_id: undefined as string | undefined,
  };

  // A second request MUST NOT call Uber before the first request has
  // persisted its provider ID. PostgreSQL uniquely indexes deliveries.order_id.
  const { data: reservation, error: reserveError } = await supabaseAdmin
    .from("deliveries")
    .insert(baseRow)
    .select("*")
    .single();
  if (reserveError?.code === "23505") {
    const { data: competing, error: competingError } = await supabaseAdmin
      .from("deliveries")
      .select("*")
      .eq("order_id", order.id)
      .maybeSingle();
    if (competingError || !competing) throw new Error("Réservation de coursier en cours : vérifiez le suivi.");
    return { delivery: competing, created: false, dispatched: !!competing.uber_delivery_id };
  }
  if (reserveError || !reservation) {
    throw new Error(reserveError?.message ?? "Impossible de réserver la demande de coursier.");
  }

  let res: Record<string, any>;
  try {
    res = await uberFetch(creds!, "/deliveries", {
      method: "POST", body: JSON.stringify(payload),
    }) as Record<string, any>;
    if (typeof res.id !== "string" || !res.id) {
      throw new Error("Uber n'a pas retourné d'identifiant de livraison.");
    }
  } catch (error) {
    // Provider errors or network timeouts are ambiguous: never auto-retry an
    // external request that might already have created/charged a courier.
    const message = error instanceof Error ? error.message : String(error);
    await supabaseAdmin.from("deliveries")
      .update({ status: "failed", failure_reason: "Dispatch Uber à rapprocher manuellement" })
      .eq("id", reservation.id).eq("status", "delivery_pending");
    slog("delivery.uber_unknown", { order_id: order.id, delivery_id: reservation.id, message });
    throw new Error("Demande Uber incertaine : vérifiez le portail Uber avant toute nouvelle tentative.");
  }

  const { data: created, error: saveError } = await supabaseAdmin
    .from("deliveries")
    .update({
      uber_delivery_id: res.id,
      tracking_url: res.tracking_url ?? null,
      courier_name: res.courier?.name ?? null,
      courier_phone: res.courier?.phone_number ?? null,
      fee_cents: res.fee ?? null,
      eta: res.dropoff_eta ?? null,
      status: mapUberStatus(res.status),
      raw: res,
    })
    .eq("id", reservation.id)
    .eq("status", "delivery_pending")
    .select("*")
    .maybeSingle();
  if (saveError || !created) {
    slog("delivery.uber_reconciliation_required", {
      order_id: order.id, delivery_id: reservation.id, uber_delivery_id: res.id,
    });
    throw new Error("Uber a créé le coursier, mais la synchronisation locale doit être vérifiée.");
  }

  const { data: advanced, error: advancedError } = await supabaseAdmin
    .from("orders")
    .update({ status: "courier_requested" })
    .eq("id", order.id)
    .eq("status", "ready_for_pickup")
    .select("id");
  if (advancedError || !advanced?.length) {
    slog("delivery.order_transition_failed", {
      order_id: order.id, delivery_id: created.id, uber_delivery_id: res.id,
    });
    throw new Error("Coursier Uber créé, mais la commande doit être rapprochée manuellement.");
  }
  await logDeliveryEvent(order.id, created.id, "delivery.created", created.status, { actor_id: actorId });
  slog("delivery.created", { order_id: order.id, uber_delivery_id: res.id });
  return { delivery: created, created: true, dispatched: true };
}

export async function logDeliveryEvent(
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

/* ------------------------------------------------------------------ */
/* Vendor order flow                                                    */
/* ------------------------------------------------------------------ */

// Vendor actions that move the ORDER state machine.
const VENDOR_ORDER_ACTIONS = {
  accept: { next: "preparing", from: ["vendor_pending", "paid"] },
  reject: { next: "cancelled", from: ["vendor_pending", "paid", "preparing"] },
  preparing: { next: "preparing", from: ["vendor_pending", "preparing"] },
  ready: { next: "ready_for_pickup", from: ["preparing"] },
} as const;

// Vendor actions that move the DELIVERY state machine (courier lifecycle).
const VENDOR_DELIVERY_ACTIONS = {
  courier_requested: "courier_requested",
  courier_assigned: "courier_assigned",
  picked_up: "picked_up",
  delivered: "delivered",
  failed: "failed",
} as const;

export const vendorUpdateOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        order_id: z.string().uuid(),
        action: z.enum([
          "accept",
          "reject",
          "preparing",
          "ready",
          "courier_requested",
          "courier_assigned",
          "picked_up",
          "delivered",
          "failed",
        ]),
        reason: z.string().max(300).nullable().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    // RLS restricts visibility/update to the bakery owner, staff or an admin.
    const { data: current, error: readErr } = await supabase
      .from("orders")
      .select("id,status,bakery_id,delivery_address,customer_name,customer_phone,delivery_notes,delivery_quote_id,paid_at")
      .eq("id", data.order_id)
      .single();
    if (readErr || !current) throw new Error("Commande introuvable");
    await assertBakeryOperator(context as never, current.bakery_id);
    // Even a pending refund must stop fulfillment while payment reconciliation
    // is underway. This is enforced on the server, never only in the vendor UI.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: refundRows, error: refundCheckError } = await supabaseAdmin
      .from("refunds")
      .select("id")
      .eq("order_id", current.id)
      .limit(1);
    if (refundCheckError) throw new Error("État des remboursements indisponible.");
    if (refundRows?.length) {
      throw new Error("Commande en remboursement : préparation et livraison bloquées.");
    }
    // Merchant fulfillment cannot run on a client-side "success" screen:
    // the signed Stripe webhook must have persisted the paid_at timestamp.
    if (data.action !== "reject" && !current.paid_at) {
      throw new Error("Paiement non confirmé par Stripe : préparation et livraison indisponibles.");
    }

    /* ---- Courier-lifecycle actions ---- */
    if (data.action in VENDOR_DELIVERY_ACTIONS) {
      const { applyDeliveryStatus } = await import("@/lib/delivery-ops.server");
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: delivery } = await supabaseAdmin
        .from("deliveries")
        .select("id,status,provider,is_test")
        .eq("order_id", data.order_id)
        .maybeSingle();
      if (!delivery) throw new Error("Aucune livraison pour cette commande — marquez d'abord « prête ».");
      if (!canVendorManuallyUpdateDelivery(delivery)) {
        throw new Error("Les statuts de livraison réelle sont confirmés par le transporteur, pas manuellement.");
      }
      const next = VENDOR_DELIVERY_ACTIONS[data.action as keyof typeof VENDOR_DELIVERY_ACTIONS];
      const result = await applyDeliveryStatus({
        orderId: data.order_id,
        deliveryId: delivery.id,
        internalStatus: next,
        eventType: `vendor.${data.action}`,
        actorId: userId,
        patch: next === "failed" ? { failure_reason: data.reason ?? "signalé par le pâtissier" } : {},
      });
      return { status: result.orderStatus ?? current.status, delivery_status: next, dispatched: false };
    }

    /* ---- Order-lifecycle actions ---- */
    const rule = VENDOR_ORDER_ACTIONS[data.action as keyof typeof VENDOR_ORDER_ACTIONS];
    if (!(rule.from as readonly string[]).includes(current.status)) {
      throw new Error(`Action impossible depuis l'état « ${current.status} ».`);
    }
    if (data.action === "ready" && !current.paid_at) {
      throw new Error("La commande doit être payée avant d'être prête pour ramassage.");
    }
    // A vendor rejection must NEVER cancel a captured Stripe payment while
    // leaving the customer charged. An authorized refund workflow is required
    // before paid orders may be cancelled (not yet production-verified).
    if (data.action === "reject" && (current.paid_at ||
        ["paid", "vendor_pending", "preparing", "ready_for_pickup",
          "courier_requested", "courier_assigned", "picked_up", "delivered"].includes(current.status))) {
      throw new Error("Commande payée : annulation et remboursement à traiter par le soutien.");
    }

    const { data: updated, error } = await supabaseAdmin
      .from("orders")
      .update({
        status: rule.next as never,
        ...(data.action === "reject" ? { cancelled_at: new Date().toISOString() } : {}),
      })
      .eq("id", data.order_id)
      .eq("bakery_id", current.bakery_id)
      .eq("status", current.status)
      .select("id,status,bakery_id,delivery_address,customer_name,customer_phone,delivery_notes,delivery_quote_id")
      .maybeSingle();
    if (error || !updated) throw new Error(error?.message ?? "La commande a changé, rafraîchissez avant de réessayer.");

    await logDeliveryEvent(data.order_id, null, `vendor.${data.action}`, null, {
      actor_id: userId,
      to_status: updated.status,
      reason: data.reason ?? null,
    });

    if (data.action === "ready") {
      // Dispatch attempt — stays a local "delivery_pending" row while the flag is off.
      try {
        const result = await runCreateDelivery(updated as never, userId);
        return { status: updated.status, delivery: result.delivery, dispatched: result.dispatched };
      } catch (e) {
        slog("delivery.create_failed", { order_id: data.order_id, error: String((e as Error).message) });
        return { status: updated.status, delivery: null, dispatched: false, error: String((e as Error).message) };
      }
    }
    return { status: updated.status, delivery: null, dispatched: false };
  });

/** Orders visible to the current vendor/admin, with their delivery state. */
export const vendorListOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ bakery_id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertBakeryOperator(context as never, data.bakery_id);
    const { data: orders, error } = await context.supabase
      .from("orders")
      .select("id,status,total_cents,created_at,customer_name,delivery_address,scheduled_for,paid_at")
      .eq("bakery_id", data.bakery_id)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);

    const ids = (orders ?? []).map((o) => o.id);
    if (ids.length === 0) return { orders: [], deliveries: {} as Record<string, string>, manual_delivery: {} as Record<string, boolean> };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: deliveries } = await supabaseAdmin
      .from("deliveries")
      .select("order_id,status,provider,is_test")
      .in("order_id", ids);
    const map: Record<string, string> = {};
    const manual_delivery: Record<string, boolean> = {};
    for (const d of deliveries ?? []) {
      map[d.order_id] = d.status ?? "";
      manual_delivery[d.order_id] = canVendorManuallyUpdateDelivery(d);
    }
    return { orders: orders ?? [], deliveries: map, manual_delivery };
  });


/* ------------------------------------------------------------------ */
/* Tracking                                                             */
/* ------------------------------------------------------------------ */

export type TrackingPayload = {
  order: {
    id: string;
    short_ref: string;
    status: string;
    created_at: string;
    scheduled_for: string | null;
    delivery_address: string | null;
    total_cents?: number;
  };
  bakery: { name: string; area: string | null } | null;
  delivery: {
    status: string | null;
    provider: string | null;
    is_test: boolean | null;
    tracking_url: string | null;
    courier_name: string | null;
    eta: string | null;
    fee_cents: number | null;
  } | null;
  events: Array<{ id: string; event_type: string; status: string | null; created_at: string }>;
};

async function buildTracking(orderId: string, opts: { includeTotals: boolean }): Promise<TrackingPayload> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: order } = await supabaseAdmin
    .from("orders")
    .select("id,status,created_at,scheduled_for,delivery_address,total_cents,bakery_id")
    .eq("id", orderId)
    .maybeSingle();
  if (!order) throw new Error("Commande introuvable");

  const [{ data: bakery }, { data: delivery }, { data: events }] = await Promise.all([
    supabaseAdmin.from("bakeries").select("name,area").eq("id", order.bakery_id).maybeSingle(),
    supabaseAdmin
      .from("deliveries")
      .select("status,provider,is_test,tracking_url,courier_name,eta,fee_cents")
      .eq("order_id", orderId)
      .maybeSingle(),
    supabaseAdmin
      .from("delivery_events")
      .select("id,event_type,status,created_at")
      .eq("order_id", orderId)
      .order("created_at", { ascending: true })
      .limit(100),
  ]);

  return {
    order: {
      id: order.id,
      short_ref: order.id.slice(0, 8).toUpperCase(),
      status: order.status,
      created_at: order.created_at,
      scheduled_for: order.scheduled_for,
      delivery_address: order.delivery_address,
      ...(opts.includeTotals ? { total_cents: order.total_cents } : {}),
    },
    bakery: bakery ?? null,
    delivery: delivery ?? null,
    events: events ?? [],
  };
}

/** Public tracking by unguessable token. Never exposes account or payment data. */
export const getTrackingByToken = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ token: z.string().min(20).max(120) }).parse(input))
  .handler(async ({ data }): Promise<TrackingPayload> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order } = await supabaseAdmin
      .from("orders")
      .select("id")
      .eq("tracking_token", data.token)
      .maybeSingle();
    if (!order) throw new Error("Lien de suivi invalide");
    return buildTracking(order.id, { includeTotals: false });
  });

/** Authenticated tracking for the order owner / bakery / admin. */
export const getOrderTracking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ order_id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: visible } = await context.supabase
      .from("orders")
      .select("id,tracking_token")
      .eq("id", data.order_id)
      .maybeSingle();
    if (!visible) throw new Error("Commande introuvable");
    const payload = await buildTracking(data.order_id, { includeTotals: true });
    return { ...payload, tracking_token: visible.tracking_token as string };
  });

/* ------------------------------------------------------------------ */
/* Admin operations                                                     */
/* ------------------------------------------------------------------ */

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase.rpc("has_any_role", {
    _user_id: context.userId,
    _roles: ["admin", "super_admin", "support_agent"],
  });
  if (!data) throw new Error("Forbidden");
}

export const adminRetryDelivery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ order_id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("id,status,bakery_id,delivery_address,customer_name,customer_phone,delivery_notes,delivery_quote_id")
      .eq("id", data.order_id)
      .maybeSingle();
    if (orderError || !order || order.status !== "ready_for_pickup") {
      throw new Error("La commande n'est pas autorisée à demander un autre coursier.");
    }
    const { data: existing, error: deliveryError } = await supabaseAdmin
      .from("deliveries")
      .select("id,status,provider,is_test")
      .eq("order_id", data.order_id)
      .maybeSingle();
    if (deliveryError) throw new Error("Statut du coursier indisponible.");
    if (existing) {
      if (!["failed", "cancelled", "returned"].includes(existing.status ?? "")) {
        throw new Error("Cette livraison est encore active — annulez-la avant de réessayer.");
      }
      // A timeout from Uber can still mean a real courier was created.
      // Never erase that reservation and start another externally billable trip.
      if (existing.provider !== "test" || existing.is_test !== true) {
        throw new Error("Livraison réelle : rapprochez Uber manuellement avant toute nouvelle demande.");
      }
      const { data: removed, error: deleteError } = await supabaseAdmin
        .from("deliveries")
        .delete()
        .eq("id", existing.id)
        .eq("provider", "test")
        .eq("is_test", true)
        .select("id");
      if (deleteError || !removed?.length) {
        throw new Error("Impossible de réinitialiser la livraison de test.");
      }
      await logDeliveryEvent(data.order_id, existing.id, "delivery.retry_test", null, {
        actor_id: context.userId,
      });
    }
    return runCreateDelivery(order as never, context.userId);
  });

export const adminCancelDelivery = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ order_id: z.string().uuid(), reason: z.string().max(300).optional() }).parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: delivery } = await supabaseAdmin
      .from("deliveries")
      .select("id,status,uber_delivery_id")
      .eq("order_id", data.order_id)
      .maybeSingle();
    if (!delivery) throw new Error("Aucune livraison pour cette commande");
    if (["delivered", "cancelled"].includes(delivery.status ?? "")) throw new Error("Livraison déjà terminée");

    const { readUberCreds, uberDispatchEnabled, uberFetch } = await import("@/lib/delivery.server");
    const creds = readUberCreds();
    if (creds && uberDispatchEnabled() && delivery.uber_delivery_id) {
      await uberFetch(creds, `/deliveries/${delivery.uber_delivery_id}/cancel`, { method: "POST" });
    }
    await supabaseAdmin
      .from("deliveries")
      .update({ status: "cancelled", failure_reason: data.reason ?? "cancelled by admin" })
      .eq("id", delivery.id);
    await logDeliveryEvent(data.order_id, delivery.id, "delivery.cancelled", "cancelled", {
      actor_id: context.userId,
      reason: data.reason ?? null,
    });
    return { ok: true };
  });

export const adminListDeliveries = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ filter: z.enum(["all", "active", "failed"]).default("all") }).parse(input ?? {}),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let q = supabaseAdmin
      .from("deliveries")
      .select("id,order_id,provider,is_test,status,tracking_url,courier_name,fee_cents,eta,created_at,failure_reason")
      .order("created_at", { ascending: false })
      .limit(100);
    if (data.filter === "failed") q = q.in("status", ["failed", "returned", "cancelled"]);
    if (data.filter === "active") q = q.not("status", "in", "(delivered,failed,cancelled,returned)");
    const { data: deliveries, error } = await q;
    if (error) throw new Error(error.message);

    const { data: quotes } = await supabaseAdmin
      .from("delivery_quotes")
      .select("id,order_id,provider,is_test,fee_cents,currency,pickup_eta,dropoff_eta,expires_at,created_at,dropoff_address")
      .order("created_at", { ascending: false })
      .limit(50);

    return { deliveries: deliveries ?? [], quotes: quotes ?? [] };
  });

export const adminDeliveryDetail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ order_id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: delivery }, { data: order }, { data: events }, { data: quotes }] = await Promise.all([
      supabaseAdmin.from("deliveries").select("*").eq("order_id", data.order_id).maybeSingle(),
      supabaseAdmin.from("orders").select("*").eq("id", data.order_id).maybeSingle(),
      supabaseAdmin
        .from("delivery_events")
        .select("*")
        .eq("order_id", data.order_id)
        .order("created_at", { ascending: true }),
      supabaseAdmin
        .from("delivery_quotes")
        .select("*")
        .eq("order_id", data.order_id)
        .order("created_at", { ascending: false }),
    ]);
    return { delivery: delivery ?? null, order: order ?? null, events: events ?? [], quotes: quotes ?? [] };
  });

export const deliveryProviderStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { readUberCreds, uberDispatchEnabled } = await import("@/lib/delivery.server");
  return {
    credentials_configured: !!readUberCreds(),
    dispatch_enabled: uberDispatchEnabled(),
    webhook_configured: !!process.env["UBER_WEBHOOK_SECRET"],
  };
});

/* ------------------------------------------------------------------ */
/* Authenticated order detail (owner / bakery / admin via RLS)          */
/* ------------------------------------------------------------------ */

export const getOrderDetail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ order_id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    // RLS decides visibility: customer, bakery owner/staff, admin/support.
    const { data: order, error } = await context.supabase
      .from("orders")
      .select("*")
      .eq("id", data.order_id)
      .maybeSingle();
    if (error || !order) throw new Error("Commande introuvable");

    const { data: items } = await context.supabase
      .from("order_items")
      .select("id,name_snapshot,variant_snapshot,unit_price_cents,quantity,message,product_id")
      .eq("order_id", order.id);

    const itemIds = (items ?? []).map((i) => i.id);
    const { data: mods } = itemIds.length
      ? await context.supabase
          .from("order_item_modifiers")
          .select("order_item_id,label_snapshot,unit_price_cents,quantity")
          .in("order_item_id", itemIds)
      : { data: [] as any[] };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [{ data: bakery }, { data: delivery }, { data: payment }, { data: events }] = await Promise.all([
      supabaseAdmin.from("bakeries").select("name,area,slug").eq("id", order.bakery_id).maybeSingle(),
      supabaseAdmin
        .from("deliveries")
        .select("status,provider,is_test,tracking_url,courier_name,eta,fee_cents,failure_reason")
        .eq("order_id", order.id)
        .maybeSingle(),
      supabaseAdmin
        .from("payments")
        .select("status,amount_cents,receipt_url,payment_method_type,created_at")
        .eq("order_id", order.id)
        .order("created_at", { ascending: false })
        .maybeSingle(),
      supabaseAdmin
        .from("order_events")
        .select("id,event_type,from_status,to_status,created_at")
        .eq("order_id", order.id)
        .order("created_at", { ascending: true })
        .limit(100),
    ]);

    return {
      order: {
        id: order.id,
        short_ref: order.id.slice(0, 8).toUpperCase(),
        status: order.status,
        created_at: order.created_at,
        scheduled_for: order.scheduled_for,
        delivery_address: order.delivery_address,
        delivery_notes: order.delivery_notes,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        subtotal_cents: order.subtotal_cents,
        delivery_fee_cents: order.delivery_fee_cents,
        service_fee_cents: order.service_fee_cents,
        tax_cents: order.tax_cents,
        tip_cents: order.tip_cents,
        discount_cents: order.discount_cents,
        total_cents: order.total_cents,
        currency: order.currency,
        tracking_token: order.tracking_token,
        bakery_id: order.bakery_id,
      },
      items: (items ?? []).map((i) => ({
        ...i,
        modifiers: (mods ?? []).filter((m: any) => m.order_item_id === i.id),
      })),
      bakery: bakery ?? null,
      delivery: delivery ?? null,
      payment: payment ?? null,
      events: events ?? [],
    };
  });

/* ------------------------------------------------------------------ */
/* Admin delivery screens                                               */
/* ------------------------------------------------------------------ */

export const adminDeliveriesList = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        status: z.string().max(40).nullable().optional(),
        provider: z.string().max(40).nullable().optional(),
        order_id: z.string().max(60).nullable().optional(),
        since: z.string().datetime().nullable().optional(),
      })
      .parse(input ?? {}),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { readUberCreds, uberDispatchEnabled } = await import("@/lib/delivery.server");

    let q = supabaseAdmin
      .from("deliveries")
      .select(
        "id,order_id,provider,is_test,status,tracking_url,courier_name,fee_cents,eta,created_at,failure_reason,uber_delivery_id,quote_id",
      )
      .order("created_at", { ascending: false })
      .limit(200);
    if (data.status) q = q.eq("status", data.status);
    if (data.provider) q = q.eq("provider", data.provider);
    if (data.since) q = q.gte("created_at", data.since);
    if (data.order_id) q = q.ilike("order_id", `${data.order_id}%`);

    const { data: deliveries, error } = await q;
    if (error) throw new Error(error.message);

    const ids = (deliveries ?? []).map((d) => d.order_id);
    const { data: orders } = ids.length
      ? await supabaseAdmin.from("orders").select("id,status,customer_name,total_cents").in("id", ids)
      : { data: [] as any[] };

    return {
      deliveries: deliveries ?? [],
      orders: orders ?? [],
      integration: {
        credentials_configured: !!readUberCreds(),
        dispatch_enabled: uberDispatchEnabled(),
        webhook_configured: !!process.env["UBER_WEBHOOK_SECRET"],
      },
    };
  });

export const adminDeliveryById = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ delivery_id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: delivery } = await supabaseAdmin
      .from("deliveries")
      .select("*")
      .eq("id", data.delivery_id)
      .maybeSingle();
    if (!delivery) throw new Error("Livraison introuvable");

    const [{ data: order }, { data: events }, { data: quotes }, { data: bakery }] = await Promise.all([
      supabaseAdmin.from("orders").select("*").eq("id", delivery.order_id).maybeSingle(),
      supabaseAdmin
        .from("delivery_events")
        .select("*")
        .eq("order_id", delivery.order_id)
        .order("created_at", { ascending: true }),
      supabaseAdmin
        .from("delivery_quotes")
        .select("*")
        .eq("id", delivery.quote_id ?? "00000000-0000-0000-0000-000000000000")
        .maybeSingle(),
      supabaseAdmin.from("bakeries").select("name,pickup_address,area").eq("id", (await supabaseAdmin.from("orders").select("bakery_id").eq("id", delivery.order_id).maybeSingle()).data?.bakery_id ?? "00000000-0000-0000-0000-000000000000").maybeSingle(),
    ]);

    const { readUberCreds, uberDispatchEnabled } = await import("@/lib/delivery.server");
    return {
      delivery,
      order: order ?? null,
      bakery: bakery ?? null,
      quote: quotes ?? null,
      events: events ?? [],
      integration: {
        credentials_configured: !!readUberCreds(),
        dispatch_enabled: uberDispatchEnabled(),
        webhook_configured: !!process.env["UBER_WEBHOOK_SECRET"],
      },
    };
  });
