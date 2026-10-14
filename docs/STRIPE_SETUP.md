> **INNTIME migration note (2026-10-14):** This is a historical test-mode setup guide. The app can create PaymentIntents but does **not** yet collect or confirm payment in the checkout UI. Do not switch live payment fulfillment on until the end-to-end integration is completed, production secrets are configured on the actual host, and signed webhooks are verified. See [INNTIME_DEPLOYMENT.md](./INNTIME_DEPLOYMENT.md).

# Stripe Integration Setup (Test Mode)

## Architecture

- **Server-side total calculation**: `src/lib/checkout.functions.ts` (`prepareCheckout`) — never trusts the client. Recomputes subtotal from `products`/`product_variants`, adds QC tax (14.975%), service fee (150¢), delivery fee (placeholder 850¢ until Uber Direct quote), tip.
- **Idempotency**: client passes a UUID `idempotency_key`; if reused, the existing order/PaymentIntent is returned instead of creating duplicates.
- **PaymentIntent**: created with Stripe `Idempotency-Key: order:{order_id}` header, automatic payment methods enabled (covers cards, Apple Pay, Google Pay).
- **Webhook**: `POST /api/public/webhooks/stripe` — HMAC-SHA256 signature verification, 5-minute replay window, event deduped via `webhook_events.event_id`.
- **State machine**: enforced by `validate_order_status_transition` trigger on `public.orders`.

## Tables

| Table | Purpose |
|---|---|
| `payments` | One row per PaymentIntent (succeeded/failed/refunded). |
| `payment_attempts` | Every PaymentIntent attempt (incl. failures). |
| `refunds` | Stripe refund objects, kept in sync via webhook. |
| `disputes` | Stripe chargebacks. |
| `webhook_events` | Raw payload + signature_valid + status. |
| `delivery_events` | Lifecycle log for Uber Direct (prepared, not wired). |

## Required Secrets

To activate live PaymentIntents and webhooks, add the following via your production hosting secret manager:

1. **`STRIPE_SECRET_KEY`** — `sk_test_...` (use the **test** key for now). Found at https://dashboard.stripe.com/test/apikeys
2. **`STRIPE_WEBHOOK_SECRET`** — `whsec_...`. After creating an endpoint pointing to `https://inntime.ca/api/public/webhooks/stripe` in the Stripe dashboard (Developers → Webhooks), copy the signing secret.
3. *(Later, for live)* **`STRIPE_PUBLISHABLE_KEY`** — only when wiring Stripe Elements client-side. Test publishable key is also `pk_test_...`.

### Recommended webhook events to subscribe to

- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `charge.refunded`
- `refund.created`
- `refund.updated`
- `charge.dispute.created`
- `charge.dispute.updated`
- `charge.dispute.closed`

## Order state machine

```
pending_payment ──► paid ──► vendor_pending ──► preparing
       │                                            │
       ├──► payment_failed ──► pending_payment      ▼
       │                                       ready_for_pickup
       └──► cancelled                                │
                                                    ▼
                                              courier_requested
                                                    │
                                                    ▼
                                              courier_assigned
                                                    │
                                                    ▼
                                                 picked_up
                                                    │
                                                    ▼
                                                 delivered

Any state → refunded / failed_delivery / cancelled (where allowed)
```

Invalid transitions raise `Invalid order status transition: X -> Y` at the database layer.

## Admin views

- `/admin/payments` — Stripe PaymentIntent history with status + failure messages.
- `/admin/refunds` — refunds (auto-synced via webhook).
- `/admin/disputes` — chargebacks + evidence deadlines.
- `/admin/webhooks` — every received webhook with signature validity, processing status, error.
- `/admin/security` — auth events + OTP attempts (Sub-phase B).

## What is NOT yet wired (intentional)

- Stripe Elements client UI on `/cart` → `/checkout` — pending secrets.
- Manual refund button in `/admin/refunds` — pending secrets.
- Apple Pay / Google Pay domain verification — auto-handled by `automatic_payment_methods` once Stripe Elements ships.
- Live Stripe key — staying on test mode until QA pass.
