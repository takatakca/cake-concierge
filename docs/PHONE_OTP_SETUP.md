# Phone OTP (SMS) — Activation Guide

Phone-based login (`/login/phone`) is fully implemented in the codebase but
**intentionally gated** until Twilio credentials are provided. Until then,
the UI shows a clear "Connexion téléphone non configurée" fallback, and all
existing email + Google authentication flows continue to work normally.

## Why gated

Supabase Auth's phone provider requires an SMS gateway. Lovable Cloud uses
Twilio Programmable Messaging. Without these credentials, `signInWithOtp({
phone })` returns `Unsupported phone provider`.

## Required secrets

When ready to activate, provide these three values:

| Secret                          | Where to find it (Twilio Console)                       |
| ------------------------------- | ------------------------------------------------------- |
| `TWILIO_ACCOUNT_SID`            | Console → Account Info → Account SID (starts with `AC`) |
| `TWILIO_AUTH_TOKEN`             | Console → Account Info → Auth Token                     |
| `TWILIO_MESSAGING_SERVICE_SID`  | Messaging → Services → your service SID (starts with `MG`) |

The Messaging Service must have at least one verified Canadian (or
toll-free) sender number attached and SMS geo-permissions enabled for
Canada and the US.

## Activation steps (do not run until secrets are provided)

1. Add the three secrets above via Lovable Cloud → Secrets.
2. Configure the Supabase phone provider with `provider: twilio` and the
   three values.
3. Smoke test: open `/login/phone`, request a code with a real Canadian
   number, verify the SMS arrives within ~10 seconds, and confirm the
   `otp_attempts` table records the send + verify rows.
4. Verify `profiles.phone_verified` flips to `true` after a successful
   verification.

## Operational safeguards already in place

- **Rate-limit table**: `public.otp_attempts` (`identifier`, `attempt_type`,
  `ip_address`, `success`, `created_at`) — already created and admin-readable.
- **Audit table**: `public.auth_events` — captures sign-in / sign-out /
  password reset / OTP events for admins and support.
- **Resend cooldown**: 60 s client-side cooldown on the phone login form.
- **E.164 normalization**: Canada-first formatting, accepts +international.
- **Admin view**: `/admin/security` lists the latest OTP attempts and auth
  events for any user with role `admin`, `super_admin`, or `support_agent`.
- **Role expansion**: `app_role` enum now includes `customer`, `vendor`,
  `vendor_staff`, `admin`, `super_admin`, `support_agent`. Route guards live
  in `src/routes/_authenticated.tsx` (auth) and per-page role checks via
  `useAuth().isAdmin / isSupport / isVendor / hasRole / hasAnyRole`.

## RLS review summary

| Table           | Read                                              | Write                                          |
| --------------- | ------------------------------------------------- | ---------------------------------------------- |
| `profiles`      | self or admin                                     | self insert / update                           |
| `user_roles`    | self or admin                                     | admin only                                     |
| `bakeries`      | public (active) or owner / admin                  | admin insert; owner / admin update; admin delete |
| `bakery_staff`  | self, bakery owner, admin / super_admin / support | bakery owner or admin / super_admin            |
| `products`      | public (active) or owner / admin                  | owner / admin                                  |
| `orders`        | customer, bakery owner, admin                     | customer insert; owner / admin update          |
| `order_items`   | order participants (customer / owner / admin)     | customer insert                                |
| `deliveries`    | order participants                                | server-only (service role)                     |
| `webhook_events`| admin                                             | server-only (service role)                     |
| `otp_attempts`  | admin / super_admin / support_agent               | server-only (service role)                     |
| `auth_events`   | admin / super_admin / support_agent               | server-only (service role)                     |

No anonymous write access exists on any user-data table.
