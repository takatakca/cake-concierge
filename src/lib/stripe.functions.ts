// Stripe payment foundation. Requires STRIPE_SECRET_KEY secret.
// Creates a PaymentIntent for an existing order. Webhooks land at
// /api/public/webhooks/stripe (to be added when STRIPE_WEBHOOK_SECRET is set).
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const Input = z.object({ order_id: z.string().uuid() });

export const createPaymentIntent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => Input.parse(input))
  .handler(async ({ data, context }) => {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("Missing STRIPE_SECRET_KEY");

    const { supabase, userId } = context;
    const { data: order, error } = await supabase
      .from("orders")
      .select("id,total_cents,currency,user_id,status")
      .eq("id", data.order_id)
      .single();
    if (error || !order) throw new Error("Order not found");
    if (order.user_id !== userId) throw new Error("Forbidden");
    if (order.status !== "pending_payment") throw new Error("Order is not awaiting payment");

    const body = new URLSearchParams({
      amount: String(order.total_cents),
      currency: order.currency.toLowerCase(),
      "automatic_payment_methods[enabled]": "true",
      "metadata[order_id]": order.id,
    });

    const res = await fetch("https://api.stripe.com/v1/payment_intents", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Stripe error: ${res.status} ${text}`);
    }
    const intent = (await res.json()) as { id: string; client_secret: string };

    await supabase.from("orders").update({ stripe_payment_intent_id: intent.id }).eq("id", order.id);

    return { client_secret: intent.client_secret, payment_intent_id: intent.id };
  });
