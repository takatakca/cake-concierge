import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { checkOtpRateLimit, recordOtpAttempt, logAuthEvent } from "@/lib/auth-log.functions";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/login/phone")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Connexion par téléphone — INNTIME" },
      { name: "description", content: "Connectez-vous avec votre numéro de téléphone et un code à 6 chiffres." },
    ],
  }),
  component: PhoneLoginPage,
});

// E.164 Canada/US default
function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;
  if (raw.trim().startsWith("+")) return "+" + digits;
  if (digits.length === 10) return "+1" + digits;
  if (digits.length === 11 && digits.startsWith("1")) return "+" + digits;
  return null;
}

function formatCanadianDisplay(raw: string): string {
  const d = raw.replace(/\D/g, "").slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

const RESEND_SECONDS = 60;

function PhoneLoginPage() {
  const nav = useNavigate();
  const { redirect } = useSearch({ from: "/login/phone" });
  const safeRedirect = redirect && redirect.startsWith("/") ? redirect : "/account";

  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phoneInput, setPhoneInput] = useState("");
  const [e164, setE164] = useState("");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  const sendOtp = async (phone: string) => {
    setLoading(true);
    const rl = await checkOtpRateLimit({ data: { identifier: phone } }).catch(() => ({ allowed: true as const }));
    if (!rl.allowed) {
      setLoading(false);
      toast.error("Trop de tentatives", { description: "Attendez une heure avant de réessayer." });
      return false;
    }
    const { error } = await supabase.auth.signInWithOtp({
      phone,
      options: { channel: "sms" },
    });
    setLoading(false);
    void recordOtpAttempt({ data: { identifier: phone, attempt_type: "send", success: !error } }).catch(() => {});
    void logAuthEvent({ data: { event_type: "otp.sent", identifier: phone, success: !error, metadata: error ? { message: error.message } : {} } }).catch(() => {});
    if (error) {
      const msg = error.message || "";
      if (msg.toLowerCase().includes("provider") || msg.toLowerCase().includes("not enabled") || msg.toLowerCase().includes("unsupported")) {
        toast.error("Connexion téléphone indisponible", {
          description: "Le fournisseur SMS n'est pas encore configuré. Utilisez Google ou courriel pour le moment.",
        });
      } else {
        toast.error("Envoi du code impossible", { description: msg });
      }
      return false;
    }
    setCooldown(RESEND_SECONDS);
    return true;
  };

  const onSubmitPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    const phone = normalizePhone(phoneInput);
    if (!phone) {
      toast.error("Numéro invalide", { description: "Entrez un numéro à 10 chiffres (Canada/US) ou format +international." });
      return;
    }
    setE164(phone);
    const ok = await sendOtp(phone);
    if (ok) {
      setStep("code");
      setTimeout(() => inputsRef.current[0]?.focus(), 50);
    }
  };

  const onCodeChange = (i: number, val: string) => {
    const digit = val.replace(/\D/g, "").slice(-1);
    const next = [...code];
    next[i] = digit;
    setCode(next);
    if (digit && i < 5) inputsRef.current[i + 1]?.focus();
  };

  const onCodeKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[i] && i > 0) inputsRef.current[i - 1]?.focus();
  };

  const onCodePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ["", "", "", "", "", ""];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setCode(next);
    inputsRef.current[Math.min(pasted.length, 5)]?.focus();
    if (pasted.length === 6) void verifyCode(pasted);
  };

  const verifyCode = async (codeStr?: string) => {
    const token = codeStr ?? code.join("");
    if (token.length !== 6) {
      toast.error("Code incomplet");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({ phone: e164, token, type: "sms" });
    setLoading(false);
    void recordOtpAttempt({ data: { identifier: e164, attempt_type: "verify", success: !error } }).catch(() => {});
    void logAuthEvent({ data: { event_type: "otp.verified", identifier: e164, success: !error, metadata: error ? { message: error.message } : {} } }).catch(() => {});
    if (error) {
      toast.error("Code invalide", { description: error.message });
      setCode(["", "", "", "", "", ""]);
      inputsRef.current[0]?.focus();
      return;
    }
    // mark phone verified
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("profiles").update({ phone: e164, phone_verified: true, last_login_at: new Date().toISOString() }).eq("id", user.id);
    }
    toast.success("Bienvenue !");
    nav({ to: safeRedirect });
  };

  const onResend = async () => {
    if (cooldown > 0) return;
    await sendOtp(e164);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-3xl">Connexion par téléphone</h1>
      <p className="mt-2 text-sm text-muted-foreground">Recevez un code à 6 chiffres par SMS.</p>

      <div className="mt-6 rounded-xl border border-amber-300/60 bg-amber-50 p-4 text-sm text-amber-900">
        <p className="font-medium">Connexion téléphone bientôt disponible</p>
        <p className="mt-1 text-amber-800">
          Le fournisseur SMS n'est pas encore activé. Utilisez Google ou votre courriel pour le moment.{" "}
          <Link to="/login" className="underline">Retour aux autres méthodes</Link>.
        </p>
      </div>

      {step === "phone" ? (
        <form onSubmit={onSubmitPhone} className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card">
          <label className="block text-sm font-medium">Numéro de téléphone</label>
          <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2.5">
            <span className="text-sm text-muted-foreground">🇨🇦 +1</span>
            <input
              type="tel"
              required
              autoComplete="tel"
              inputMode="numeric"
              placeholder="(514) 555-0123"
              value={formatCanadianDisplay(phoneInput)}
              onChange={(e) => setPhoneInput(e.target.value)}
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <button disabled={loading} className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {loading ? "Envoi…" : "Recevoir le code"}
          </button>
          <p className="text-center text-xs text-muted-foreground">
            <Link to="/login" className="underline">Retour aux autres méthodes</Link>
          </p>
        </form>
      ) : (
        <div className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Code envoyé au</p>
            <p className="font-medium">{e164}</p>
          </div>
          <div className="flex justify-center gap-2" onPaste={onCodePaste}>
            {code.map((d, i) => (
              <input
                key={i}
                ref={(el) => { inputsRef.current[i] = el; }}
                value={d}
                onChange={(e) => onCodeChange(i, e.target.value)}
                onKeyDown={(e) => onCodeKeyDown(i, e)}
                inputMode="numeric"
                maxLength={1}
                className="h-12 w-10 rounded-lg border border-border bg-background text-center text-lg font-semibold outline-none focus:border-primary"
              />
            ))}
          </div>
          <button
            onClick={() => verifyCode()}
            disabled={loading || code.join("").length !== 6}
            className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {loading ? "Vérification…" : "Vérifier"}
          </button>
          <div className="flex items-center justify-between text-sm">
            <button onClick={() => { setStep("phone"); setCode(["", "", "", "", "", ""]); }} className="text-muted-foreground underline">
              Changer le numéro
            </button>
            <button onClick={onResend} disabled={cooldown > 0} className="text-primary underline disabled:opacity-50 disabled:no-underline">
              {cooldown > 0 ? `Renvoyer (${cooldown}s)` : "Renvoyer le code"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
