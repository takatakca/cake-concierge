import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestIP } from "@tanstack/react-start/server";

type LogInput = {
  event_type: string;
  identifier?: string | null;
  user_id?: string | null;
  success: boolean;
  metadata?: Record<string, unknown> | null;
};

type OtpInput = {
  identifier: string;
  attempt_type: "send" | "verify";
  success: boolean;
};

function getIp(): string | null {
  try {
    const xf = getRequestHeader("x-forwarded-for");
    if (xf) return xf.split(",")[0].trim();
    return getRequestIP() ?? null;
  } catch {
    return null;
  }
}

export const logAuthEvent = createServerFn({ method: "POST" })
  .inputValidator((data: LogInput) => data)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ip = getIp();
    let ua: string | null = null;
    try { ua = getRequestHeader("user-agent") ?? null; } catch { /* noop */ }
    await supabaseAdmin.from("auth_events").insert({
      event_type: data.event_type,
      identifier: data.identifier ?? null,
      user_id: data.user_id ?? null,
      success: data.success,
      ip_address: ip,
      user_agent: ua,
      metadata: (data.metadata ?? {}) as never,
    });
    return { ok: true };
  });

// Rate limit: max 5 OTP sends per phone per hour, max 20 per IP per hour.
export const checkOtpRateLimit = createServerFn({ method: "POST" })
  .inputValidator((data: { identifier: string }) => data)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ip = getIp();
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const [{ count: phoneCount }, { count: ipCount }] = await Promise.all([
      supabaseAdmin.from("otp_attempts").select("*", { count: "exact", head: true })
        .eq("identifier", data.identifier).eq("attempt_type", "send").gte("created_at", since),
      ip ? supabaseAdmin.from("otp_attempts").select("*", { count: "exact", head: true })
        .eq("ip_address", ip).eq("attempt_type", "send").gte("created_at", since)
        : Promise.resolve({ count: 0 }),
    ]);
    if ((phoneCount ?? 0) >= 5) return { allowed: false, reason: "phone_limit" as const };
    if ((ipCount ?? 0) >= 20) return { allowed: false, reason: "ip_limit" as const };
    return { allowed: true as const };
  });

export const recordOtpAttempt = createServerFn({ method: "POST" })
  .inputValidator((data: OtpInput) => data)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ip = getIp();
    await supabaseAdmin.from("otp_attempts").insert({
      identifier: data.identifier,
      attempt_type: data.attempt_type,
      success: data.success,
      ip_address: ip,
    });
    return { ok: true };
  });
