// Server-authoritative checkout engine. Trusts NOTHING from the client total.
// Recomputes subtotal from products/variants, applies taxes/fees, creates an
// idempotent Order + Stripe PaymentIntent (test mode by default).
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertLivePaymentAllowed, isLiveStripeKey } from "@/lib/live-payment-policy";
import { assertPaymentMatchesOrder } from "@/lib/stripe-webhook-security";

// Tax + fees are loaded from `platform_config` + `tax_rates`. See loadPricingConfig() below.
async function loadPricingConfig(region?: string | null) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [{ data: cfg }, { data: rates }] = await Promise.all([
    supabaseAdmin.from("platform_config").select("*").eq("id", "default").maybeSingle(),
    supabaseAdmin.from("tax_rates").select("*").eq("active", true),
  ]);
  const regionCode = region ?? cfg?.default_tax_region ?? "CA-QC";
  const tax = rates?.find((r: any) => r.region_code === regionCode)
    ?? rates?.find((r: any) => r.region_code === "DEFAULT")
    ?? { rate: 0, applies_to_delivery: false, region_code: "NONE" };
  return {
    serviceFeeCents: cfg?.service_fee_cents ?? 150,
    deliveryFeeCents: cfg?.delivery_fee_default_cents ?? 850,
    deliveryProvider: cfg?.delivery_provider ?? "flat",
    taxRate: Number(tax.rate),
    taxAppliesToDelivery: !!tax.applies_to_delivery,
    taxRegion: tax.region_code,
  };
}

function slog(event: string, fields: Record<string, unknown>) {
  // Structured single-line JSON log for production observability.
  console.log(JSON.stringify({ ts: new Date().toISOString(), scope: "checkout", event, ...fields }));
}

async function ensureMockCatalogRows(bakeryId: string, items: z.infer<typeof LineInput>[]) {
  // Production checkout must NEVER overwrite merchant-managed inventory, pricing
  // or activation flags from the local demonstration catalog.
  if (process.env.INNTIME_ALLOW_MOCK_CATALOG_SEED !== "true") return;
  const { cakes, bakeries } = await import("@/data/mock");
  const requestedIds = new Set(items.map((i) => i.product_id));
  const requestedCakes = cakes.filter((cake) => requestedIds.has(cake.id));
  if (requestedCakes.length === 0) return;

  const bakery = bakeries.find((b) => b.id === bakeryId);
  if (!bakery) throw new Error("Bakery unavailable");

  for (const item of items) {
    const cake = requestedCakes.find((c) => c.id === item.product_id);
    if (!cake) continue;
    if (item.variant_id && !cake.variants.some((v) => v.id === item.variant_id)) {
      throw new Error("Invalid variant");
    }
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error: bakeryErr } = await supabaseAdmin.from("bakeries").upsert({
    id: bakery.id,
    slug: bakery.slug,
    name: bakery.name,
    area: bakery.area,
    blurb: bakery.blurb,
    cover_url: bakery.cover,
    prep_minutes: bakery.prepMins,
    same_day: bakery.sameDay,
    active: true,
    rating: bakery.rating,
  }, { onConflict: "id", ignoreDuplicates: true });
  if (bakeryErr) throw new Error(bakeryErr.message);

  const { error: productErr } = await supabaseAdmin.from("products").upsert(
    requestedCakes.map((cake) => ({
      id: cake.id,
      bakery_id: bakery.id,
      slug: cake.slug,
      name: cake.name,
      description: cake.description ?? cake.blurb,
      category: cake.categories[0] ?? null,
      base_price_cents: Math.round(cake.variants[0].price * 100),
      image_url: cake.hasRealImage ? cake.image : null,
      active: cake.sameDay,
    })),
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (productErr) throw new Error(productErr.message);

  const variantRows = requestedCakes.flatMap((cake) =>
    cake.variants.map((variant) => ({
      id: variant.id,
      product_id: cake.id,
      label: variant.size,
      price_cents: Math.round(variant.price * 100),
    })),
  );
  const { error: variantErr } = await supabaseAdmin.from("product_variants").upsert(variantRows, { onConflict: "id", ignoreDuplicates: true });
  if (variantErr) throw new Error(variantErr.message);
}

const ModifierInput = z.object({
  id: z.string().min(1).max(60),
  qty: z.number().int().min(1).max(500),
});

const LineInput = z.object({
  product_id: z.string().uuid(),
  variant_id: z.string().uuid().nullable().optional(),
  quantity: z.number().int().min(1).max(50),
  message: z.string().max(280).nullable().optional(),
  modifiers: z.array(ModifierInput).max(10).optional(),
});

const CheckoutInput = z.object({
  bakery_id: z.string().uuid(),
  customer_name: z.string().min(1).max(120),
  customer_phone: z.string().min(5).max(40),
  delivery_address: z.string().min(3).max(500),
  delivery_notes: z.string().max(500).nullable().optional(),
  scheduled_for: z.string().datetime().nullable().optional(),
  tip_cents: z.number().int().min(0).max(50_000).default(0),
  items: z.array(LineInput).min(1).max(50),
  idempotency_key: z.string().min(8).max(80),
  delivery_quote_id: z.string().uuid().nullable().optional(),
});


export const prepareCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => CheckoutInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    // Idempotency: reconnect a pending order to its existing PaymentIntent
    // instead of generating a duplicate order or charging a second time.
    const { data: existing, error: existingError } = await supabase
      .from("orders")
      .select("id,total_cents,stripe_payment_intent_id,status,tracking_token,delivery_quote_id")
      .eq("idempotency_key", data.idempotency_key)
      .eq("user_id", userId)
      .maybeSingle();
    if (existingError) throw new Error("Impossible de vérifier l'identifiant de commande.");

    if (existing) {
      let clientSecret: string | null = null;
      const paymentIntentId = existing.stripe_payment_intent_id;
      const key = process.env.STRIPE_SECRET_KEY;
      if (isLiveStripeKey(key)) {
        // Validate the activation flag even if the quote is missing.
        assertLivePaymentAllowed(key, process.env.INNTIME_ENABLE_LIVE_PAYMENTS,
          { id: existing.delivery_quote_id, is_test: false, order_id: existing.id }, existing.id);
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: quote, error: quoteError } = await supabaseAdmin
          .from("delivery_quotes")
          .select("is_test,order_id")
          .eq("id", existing.delivery_quote_id!)
          .maybeSingle();
        if (quoteError) throw quoteError;
        assertLivePaymentAllowed(key, process.env.INNTIME_ENABLE_LIVE_PAYMENTS,
          quote ? { id: existing.delivery_quote_id, is_test: quote.is_test, order_id: quote.order_id } : null,
          existing.id);
      }
      if (key && paymentIntentId && existing.status === "pending_payment") {
        const response = await fetch(
          `https://api.stripe.com/v1/payment_intents/${encodeURIComponent(paymentIntentId)}`,
          { headers: { authorization: `Bearer ${key}` } },
        );
        if (response.ok) {
          const intent = (await response.json()) as {
            id: string;
            client_secret?: string | null;
            status?: string;
            amount: number;
            currency: string;
            metadata?: { order_id?: string };
          };
          assertPaymentMatchesOrder({
            id: existing.id, total_cents: existing.total_cents,
            currency: "CAD", stripe_payment_intent_id: paymentIntentId,
          }, intent);
          if (["requires_payment_method", "requires_confirmation", "requires_action"].includes(intent.status ?? "")) {
            clientSecret = intent.client_secret ?? null;
          }
        }
      }
      return {
        order_id: existing.id,
        total_cents: existing.total_cents,
        reused: true,
        payment_intent_id: paymentIntentId ?? null,
        client_secret: clientSecret,
        status: existing.status,
        stripe_configured: !!key && !!clientSecret,
        tracking_token: existing.tracking_token as string,
      };
    }

    await ensureMockCatalogRows(data.bakery_id, data.items);

    // Validate bakery is active & accepts orders
    const { data: bakery, error: bErr } = await supabase
      .from("bakeries")
      .select("id,active,same_day")
      .eq("id", data.bakery_id)
      .single();
    if (bErr || !bakery || !bakery.active) throw new Error("Bakery unavailable");

    // Load products + variants and recompute prices server-side
    const productIds = Array.from(new Set(data.items.map((i) => i.product_id)));
    const { data: products, error: pErr } = await supabase
      .from("products")
      .select("id,name,bakery_id,base_price_cents,active")
      .in("id", productIds);
    if (pErr) throw new Error(pErr.message);

    const variantIds = data.items.map((i) => i.variant_id).filter((v): v is string => !!v);
    const variantMap = new Map<string, { id: string; product_id: string; price_cents: number; label: string }>();
    if (variantIds.length) {
      const { data: variants, error: vErr } = await supabase
        .from("product_variants")
        .select("id,product_id,price_cents,label")
        .in("id", variantIds);
      if (vErr) throw new Error(vErr.message);
      for (const v of variants ?? []) variantMap.set(v.id, v);
    }

    type ItemRow = {
      product_id: string;
      variant_id: string | null;
      name_snapshot: string;
      variant_snapshot: string | null;
      unit_price_cents: number;
      quantity: number;
      message: string | null;
    };
    type ModifierRow = {
      lineIndex: number;
      modifier_id: string;
      label_snapshot: string;
      unit_price_cents: number;
      quantity: number;
    };

    const itemRows: ItemRow[] = [];
    const modifierRows: ModifierRow[] = [];
    let subtotal = 0;

    // Import server-trusted modifier prices (single source of truth, cents).
    const { modifiers: MODIFIER_CATALOG } = await import("@/data/modifiers");
    const modifierCatalog = new Map(MODIFIER_CATALOG.map((m) => [m.id, m]));

    for (const [lineIndex, line] of data.items.entries()) {
      const product = products?.find((p) => p.id === line.product_id);
      if (!product || !product.active) throw new Error(`Product unavailable: ${line.product_id}`);
      if (product.bakery_id !== data.bakery_id) throw new Error("Cart contains items from another bakery");

      let unit = product.base_price_cents;
      let variantLabel: string | null = null;
      if (line.variant_id) {
        const v = variantMap.get(line.variant_id);
        if (!v || v.product_id !== product.id) throw new Error("Invalid variant");
        unit = v.price_cents;
        variantLabel = v.label;
      }

      // Server-recomputed modifier subtotal — client price is ignored.
      let modCents = 0;
      for (const m of line.modifiers ?? []) {
        const modifier = modifierCatalog.get(m.id);
        if (!modifier) throw new Error(`Unknown modifier: ${m.id}`);
        modCents += modifier.priceCents * m.qty;
        modifierRows.push({
          lineIndex,
          modifier_id: modifier.id,
          label_snapshot: modifier.label,
          unit_price_cents: modifier.priceCents,
          quantity: m.qty,
        });
      }

      subtotal += (unit + modCents) * line.quantity;
      itemRows.push({
        product_id: product.id,
        variant_id: line.variant_id ?? null,
        name_snapshot: product.name,
        variant_snapshot: variantLabel,
        unit_price_cents: unit + modCents,
        quantity: line.quantity,
        message: line.message ?? null,
      });
    }

    if (subtotal <= 0) throw new Error("Empty cart");

    const pricing = await loadPricingConfig();
    const service_fee_cents = pricing.serviceFeeCents;

    // Delivery fee comes from a server-issued quote when one is supplied.
    // The client may only pass a quote id — never a price.
    let delivery_fee_cents = pricing.deliveryFeeCents;
    let quote_id: string | null = null;
    let quote_is_test = false;
    if (data.delivery_quote_id) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: quote } = await supabaseAdmin
        .from("delivery_quotes")
        .select("id,user_id,bakery_id,fee_cents,expires_at,order_id,dropoff_address,order_value_cents,is_test")
        .eq("id", data.delivery_quote_id)
        .maybeSingle();
      if (!quote) throw new Error("Estimation de livraison introuvable");
      if (quote.user_id && quote.user_id !== userId) throw new Error("Estimation de livraison invalide");
      if (quote.bakery_id && quote.bakery_id !== data.bakery_id) throw new Error("Estimation de livraison invalide");
      // A quote is valid for one customer, one basket and one exact destination.
      // Never allow a cheaper quote to be reused for a different address or order.
      if (quote.order_id) throw new Error("Estimation de livraison déjà utilisée");
      if (quote.dropoff_address?.trim() !== data.delivery_address.trim()) {
        throw new Error("Adresse modifiée : recalculez les frais de livraison");
      }
      if (quote.order_value_cents !== subtotal) {
        throw new Error("Panier modifié : recalculez les frais de livraison");
      }
      if (Date.parse(quote.expires_at) <= Date.now()) throw new Error("QUOTE_EXPIRED");
      if (!Number.isSafeInteger(quote.fee_cents) || quote.fee_cents < 0) {
        throw new Error("Estimation de livraison invalide");
      }
      delivery_fee_cents = quote.fee_cents;
      quote_id = quote.id;
      quote_is_test = quote.is_test;
    }

    // Safety gate: a real charge must never rely on a demo courier estimate,
    // unquoted flat shipping, or an unintentionally configured live Stripe key.
    const configuredStripeKey = process.env.STRIPE_SECRET_KEY;
    assertLivePaymentAllowed(configuredStripeKey, process.env.INNTIME_ENABLE_LIVE_PAYMENTS,
      quote_id ? { id: quote_id, is_test: quote_is_test } : null);

    const taxBase = subtotal + (pricing.taxAppliesToDelivery ? delivery_fee_cents : 0);
    const tax_cents = Math.round(taxBase * pricing.taxRate);
    const tip_cents = data.tip_cents;
    const total_cents = subtotal + delivery_fee_cents + service_fee_cents + tax_cents + tip_cents;
    slog("checkout.priced", { user_id: userId, bakery_id: data.bakery_id, subtotal, tax_cents, total_cents, region: pricing.taxRegion, provider: pricing.deliveryProvider, quote_id });

    // Insert order
    const { data: order, error: oErr } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        bakery_id: data.bakery_id,
        status: "pending_payment",
        subtotal_cents: subtotal,
        delivery_fee_cents,
        service_fee_cents,
        tax_cents,
        tip_cents,
        total_cents,
        currency: "CAD",
        customer_name: data.customer_name,
        customer_phone: data.customer_phone,
        delivery_address: data.delivery_address,
        delivery_notes: data.delivery_notes ?? null,
        scheduled_for: data.scheduled_for ?? null,
        idempotency_key: data.idempotency_key,
        delivery_quote_id: quote_id,
      })
      .select()
      .single();
    if (oErr || !order) throw new Error(oErr?.message ?? "Order creation failed");

    if (quote_id) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      // Claim an estimate exactly once even when two browser tabs submit it.
      // The earlier read was validation, not a concurrency-safe reservation.
      const { data: claimedQuotes, error: claimError } = await supabaseAdmin
        .from("delivery_quotes")
        .update({ order_id: order.id })
        .eq("id", quote_id)
        .eq("user_id", userId)
        .is("order_id", null)
        .select("id");
      if (claimError || !claimedQuotes?.length) {
        const { error: cancelError } = await supabase
          .from("orders")
          .update({ status: "cancelled" })
          .eq("id", order.id)
          .eq("status", "pending_payment");
        if (cancelError) slog("quote.claim_cancel_failed", { order_id: order.id, message: cancelError.message });
        throw new Error("Estimation déjà utilisée. Recalculez les frais de livraison.");
      }
    }


    const { data: insertedItems, error: itemsErr } = await supabase
      .from("order_items")
      .insert(itemRows.map((r) => ({ ...r, order_id: order.id })))
      .select("id");
    if (itemsErr) throw new Error(itemsErr.message);

    const orderItemModifierRows: Array<{
      order_item_id: string;
      modifier_id: string;
      label_snapshot: string;
      unit_price_cents: number;
      quantity: number;
    }> = [];
    for (const modifier of modifierRows) {
      const order_item_id = insertedItems?.[modifier.lineIndex]?.id;
      if (order_item_id) orderItemModifierRows.push({ order_item_id, modifier_id: modifier.modifier_id, label_snapshot: modifier.label_snapshot, unit_price_cents: modifier.unit_price_cents, quantity: modifier.quantity });
    }
    if (orderItemModifierRows.length) {
      const { error: modifierErr } = await supabase.from("order_item_modifiers").insert(orderItemModifierRows);
      if (modifierErr) throw new Error(modifierErr.message);
    }

    // Create Stripe PaymentIntent (test mode if STRIPE_SECRET_KEY is sk_test_...)
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      // Architecture is in place but Stripe is not yet configured.
      return {
        order_id: order.id,
        total_cents,
        reused: false,
        payment_intent_id: null as string | null,
        client_secret: null as string | null,
        status: order.status,
        stripe_configured: false,
        delivery_fee_cents,
        quote_id,
        tracking_token: order.tracking_token as string,
      };
    }

    const body = new URLSearchParams({
      amount: String(total_cents),
      currency: "cad",
      "automatic_payment_methods[enabled]": "true",
      "metadata[order_id]": order.id,
      "metadata[user_id]": userId,
    });

    const res = await fetch("https://api.stripe.com/v1/payment_intents", {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/x-www-form-urlencoded",
        "idempotency-key": `order:${order.id}`,
      },
      body,
    });

    if (!res.ok) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const text = await res.text();
      slog("payment_intent.failed", { order_id: order.id, status: res.status });
      await supabaseAdmin.from("payment_attempts").insert({
        order_id: order.id,
        status: "failed",
        amount_cents: total_cents,
        failure_code: String(res.status),
        failure_message: text.slice(0, 500),
      });
      throw new Error(`Stripe error: ${res.status}`);
    }

    const intent = (await res.json()) as {
      id: string;
      client_secret: string | null;
      status: string;
      amount: number;
      currency: string;
      metadata?: { order_id?: string };
    };
    // Reject an unexpected Stripe response before exposing a client_secret.
    assertPaymentMatchesOrder(
      { id: order.id, total_cents, currency: "CAD", stripe_payment_intent_id: intent.id },
      intent,
    );
    if (!intent.client_secret || typeof intent.client_secret !== "string") {
      throw new Error("Stripe n'a pas fourni de secret de paiement valide.");
    }
    slog("payment_intent.created", { order_id: order.id, intent_id: intent.id, amount: total_cents });

    // These are *server-owned* fields. Client RLS can legitimately reject
    // modifications even while allowing the original order INSERT. Use the
    // service role on this verified server path; never silently ignore writes.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: linkedRows, error: orderLinkError } = await supabaseAdmin
      .from("orders")
      .update({ stripe_payment_intent_id: intent.id })
      .eq("id", order.id)
      .eq("user_id", userId)
      .eq("status", "pending_payment")
      .is("stripe_payment_intent_id", null)
      .select("id");
    if (orderLinkError) throw new Error("Impossible d'associer le paiement à la commande.");
    if (!linkedRows?.length) {
      // Another request may have finished the same idempotent Stripe setup.
      // Never overwrite a different intent linked to this order.
      const { data: current, error: currentError } = await supabaseAdmin
        .from("orders")
        .select("stripe_payment_intent_id")
        .eq("id", order.id)
        .eq("user_id", userId)
        .maybeSingle();
      if (currentError || current?.stripe_payment_intent_id !== intent.id) {
        throw new Error("Un autre paiement est déjà associé à cette commande.");
      }
    }

    // Ignore duplicates to avoid downgrading a payment already confirmed by
    // a Stripe webhook delivered between PaymentIntent creation and this write.
    const { error: paymentInsertError } = await supabaseAdmin
      .from("payments")
      .upsert({
        order_id: order.id,
        stripe_payment_intent_id: intent.id,
        status: intent.status,
        amount_cents: total_cents,
        currency: "CAD",
      }, { onConflict: "stripe_payment_intent_id", ignoreDuplicates: true });
    if (paymentInsertError) {
      throw new Error("Impossible d'enregistrer le dossier de paiement.");
    }
    const { data: paymentRow, error: paymentReadError } = await supabaseAdmin
      .from("payments")
      .select("order_id,amount_cents,currency")
      .eq("stripe_payment_intent_id", intent.id)
      .maybeSingle();
    if (paymentReadError || !paymentRow ||
        paymentRow.order_id !== order.id || paymentRow.amount_cents !== total_cents ||
        paymentRow.currency.toUpperCase() !== "CAD") {
      throw new Error("Le dossier de paiement n'appartient pas à cette commande.");
    }

    const { error: attemptError } = await supabaseAdmin.from("payment_attempts").insert({
      order_id: order.id,
      stripe_payment_intent_id: intent.id,
      status: intent.status,
      amount_cents: total_cents,
    });
    if (attemptError) {
      slog("payment_attempt.audit_failed", { order_id: order.id, code: attemptError.code });
      // The persisted intent remains recoverable from the order detail page.
      // Do not expose payment details when the payment audit write fails.
      throw new Error("Journal du paiement indisponible. Réessayez depuis la commande.");
    }

    return {
      order_id: order.id,
      total_cents,
      reused: false,
      payment_intent_id: intent.id,
      client_secret: intent.client_secret,
      status: order.status,
      stripe_configured: true,
      delivery_fee_cents,
      quote_id,
      tracking_token: order.tracking_token as string,
    };
  });
