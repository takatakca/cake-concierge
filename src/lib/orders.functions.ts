import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const ItemSchema = z.object({
  product_id: z.string().uuid().nullable().optional(),
  variant_id: z.string().uuid().nullable().optional(),
  name_snapshot: z.string().min(1).max(255),
  variant_snapshot: z.string().max(120).optional().nullable(),
  unit_price_cents: z.number().int().min(0),
  quantity: z.number().int().min(1).max(50),
  message: z.string().max(280).optional().nullable(),
});

const CreateOrderInput = z.object({
  bakery_id: z.string().uuid(),
  customer_name: z.string().min(1).max(120),
  customer_phone: z.string().min(5).max(40),
  delivery_address: z.string().min(3).max(500),
  delivery_notes: z.string().max(500).optional().nullable(),
  scheduled_for: z.string().datetime().nullable().optional(),
  items: z.array(ItemSchema).min(1).max(50),
  delivery_fee_cents: z.number().int().min(0).default(0),
  service_fee_cents: z.number().int().min(0).default(0),
  tax_cents: z.number().int().min(0).default(0),
  currency: z.string().length(3).default("CAD"),
});

export const createOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => CreateOrderInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const subtotal = data.items.reduce((s, i) => s + i.unit_price_cents * i.quantity, 0);
    const total = subtotal + data.delivery_fee_cents + data.service_fee_cents + data.tax_cents;

    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        user_id: userId,
        bakery_id: data.bakery_id,
        status: "pending_payment",
        subtotal_cents: subtotal,
        delivery_fee_cents: data.delivery_fee_cents,
        service_fee_cents: data.service_fee_cents,
        tax_cents: data.tax_cents,
        total_cents: total,
        currency: data.currency,
        customer_name: data.customer_name,
        customer_phone: data.customer_phone,
        delivery_address: data.delivery_address,
        delivery_notes: data.delivery_notes ?? null,
        scheduled_for: data.scheduled_for ?? null,
      })
      .select()
      .single();

    if (error || !order) throw new Error(error?.message ?? "Failed to create order");

    const itemRows = data.items.map((i) => ({
      order_id: order.id,
      product_id: i.product_id ?? null,
      variant_id: i.variant_id ?? null,
      name_snapshot: i.name_snapshot,
      variant_snapshot: i.variant_snapshot ?? null,
      unit_price_cents: i.unit_price_cents,
      quantity: i.quantity,
      message: i.message ?? null,
    }));

    const { error: itemsErr } = await supabase.from("order_items").insert(itemRows);
    if (itemsErr) throw new Error(itemsErr.message);

    return { order_id: order.id, total_cents: total };
  });
