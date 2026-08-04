// Server-only Uber Direct helpers. Never imported from client code.
const TOKEN_URL = "https://login.uber.com/oauth/v2/token";
const API_BASE = "https://api.uber.com/v1/customers";

export type UberCreds = { customerId: string; clientId: string; clientSecret: string };

export function readUberCreds(): UberCreds | null {
  const customerId = process.env["UBER_DIRECT_CUSTOMER_ID"];
  const clientId = process.env["UBER_DIRECT_CLIENT_ID"];
  const clientSecret = process.env["UBER_DIRECT_CLIENT_SECRET"];
  if (!customerId || !clientId || !clientSecret) return null;
  return { customerId, clientId, clientSecret };
}

export function uberDispatchEnabled() {
  return String(process.env["ENABLE_UBER_DIRECT"] ?? "false").toLowerCase() === "true";
}

export async function uberToken(creds: UberCreds) {
  const body = new URLSearchParams({
    client_id: creds.clientId,
    client_secret: creds.clientSecret,
    grant_type: "client_credentials",
    scope: "eats.deliveries direct.organizations",
  });
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    body,
    headers: { "content-type": "application/x-www-form-urlencoded" },
  });
  if (!res.ok) throw new Error(`Uber auth failed: ${res.status}`);
  const json = (await res.json()) as { access_token: string };
  return json.access_token;
}

export async function uberFetch(creds: UberCreds, path: string, init: RequestInit) {
  const token = await uberToken(creds);
  const res = await fetch(`${API_BASE}/${creds.customerId}${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  const text = await res.text();
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    const err = new Error(`Uber ${path} failed: ${res.status} ${text.slice(0, 400)}`);
    (err as { payload?: unknown }).payload = json;
    throw err;
  }
  return json as Record<string, unknown>;
}

/** Map an Uber delivery status onto our internal state machine. */
export function mapUberStatus(status?: string | null): string {
  switch ((status ?? "").toLowerCase()) {
    case "pending":
      return "courier_requested";
    case "pickup":
    case "courier_assigned":
      return "courier_assigned";
    case "pickup_imminent":
    case "pickup_arrived":
      return "courier_arriving";
    case "dropoff":
    case "dropoff_imminent":
      return "in_transit";
    case "picked_up":
      return "picked_up";
    case "delivered":
      return "delivered";
    case "canceled":
    case "cancelled":
      return "cancelled";
    case "returned":
ăă      return "returned";
    case "failed":
      return "failed";
    default:
      return "delivery_pending";
  }
}
