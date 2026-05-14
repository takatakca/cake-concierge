// Uber Direct API foundation. Requires UBER_DIRECT_CUSTOMER_ID,
// UBER_DIRECT_CLIENT_ID, UBER_DIRECT_CLIENT_SECRET secrets at runtime.
// Flow: OAuth token -> quote -> create delivery -> webhook updates.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const TOKEN_URL = "https://login.uber.com/oauth/v2/token";
const API_BASE = "https://api.uber.com/v1/customers";

async function getUberToken() {
  const id = process.env.UBER_DIRECT_CLIENT_ID;
  const secret = process.env.UBER_DIRECT_CLIENT_SECRET;
  if (!id || !secret) throw new Error("Missing Uber Direct credentials");
  const body = new URLSearchParams({
    client_id: id,
    client_secret: secret,
    grant_type: "client_credentials",
    scope: "eats.deliveries direct.organizations",
  });
  const res = await fetch(TOKEN_URL, { method: "POST", body, headers: { "content-type": "application/x-www-form-urlencoded" } });
  if (!res.ok) throw new Error(`Uber auth failed: ${res.status}`);
  const json = (await res.json()) as { access_token: string };
  return json.access_token;
}

const QuoteInput = z.object({
  pickup_address: z.string().min(3),
  dropoff_address: z.string().min(3),
  pickup_phone_number: z.string().min(5).optional(),
  dropoff_phone_number: z.string().min(5).optional(),
  pickup_ready_dt: z.string().datetime().optional(),
  pickup_deadline_dt: z.string().datetime().optional(),
});

export const getDeliveryQuote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => QuoteInput.parse(input))
  .handler(async ({ data }) => {
    const customerId = process.env.UBER_DIRECT_CUSTOMER_ID;
    if (!customerId) throw new Error("Missing UBER_DIRECT_CUSTOMER_ID");
    const token = await getUberToken();
    const res = await fetch(`${API_BASE}/${customerId}/delivery_quotes`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Uber quote failed: ${res.status} ${text}`);
    }
    return res.json() as Promise<{ id: string; fee: number; currency: string; duration: number; pickup_duration: number; dropoff_eta: string }>;
  });
