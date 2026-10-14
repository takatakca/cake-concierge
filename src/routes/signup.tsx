import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getGoogleOAuthUrl, safeAccountRedirect } from "@/lib/google-oauth";
import { logAuthEvent } from "@/lib/auth-log.functions";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/signup")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Créer un compte — INNTIME" },
      { name: "description", content: "Créez votre compte INNTIME pour commander vos pâtisseries préférées." },
    ],
  }),
  component: SignupPage,
});

const signupSchema = z.object({
  name: z.string().trim().min(1, "Nom requis").max(120),
  email: z.string().trim().email("Courriel invalide").max(255),
  password: z.string().min(8, "Minimum 8 caractères").max(128),
});

function SignupPage() {
  const nav = useNavigate();
  const { redirect } = useSearch({ from: "/signup" });
  const safeRedirect = safeAccountRedirect(redirect);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const onGoogle = async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    try {
      const url = await getGoogleOAuthUrl(safeRedirect);
      // Starting an OAuth redirect is NOT a successful login. The Supabase
      // session must be established after the provider callback.
      void logAuthEvent({
        data: { event_type: "oauth.google.initiated", success: true },
      }).catch(() => {});
      window.location.assign(url);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      toast.error("Inscription Google indisponible", { description: message });
      void logAuthEvent({
        data: { event_type: "oauth.google.failed", success: false, metadata: { message } },
      }).catch(() => {});
    } finally {
      setGoogleLoading(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInfo(null);
    const parsed = signupSchema.safeParse({ name, email, password });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);
    const { error, data } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { display_name: parsed.data.name, full_name: parsed.data.name },
        emailRedirectTo: `${window.location.origin}${safeRedirect}`,
      },
    });
    setLoading(false);
    void logAuthEvent({ data: { event_type: "signup.email", identifier: parsed.data.email, success: !error, metadata: error ? { message: error.message } : {} } }).catch(() => {});
    if (error) { toast.error("Inscription impossible", { description: error.message }); return; }
    if (data.session) {
      toast.success("Compte créé !");
      nav({ to: safeRedirect });
    } else {
      setInfo("Vérifiez votre boîte courriel pour confirmer votre adresse.");
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-3xl">Créer un compte</h1>
      <p className="mt-2 text-sm text-muted-foreground">Suivez vos commandes et payez plus rapidement.</p>

      <button
        onClick={onGoogle}
        disabled={googleLoading}
        className="mt-8 flex w-full items-center justify-center gap-3 rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold shadow-sm transition hover:bg-muted disabled:opacity-50"
      >
        <GoogleIcon />
        {googleLoading ? "Redirection…" : "Continuer avec Google"}
      </button>

      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
        <div className="h-px flex-1 bg-border" /> ou <div className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card">
        <input required autoComplete="name" placeholder="Nom complet" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm" />
        <input type="email" required autoComplete="email" placeholder="Courriel" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm" />
        <input type="password" required minLength={8} autoComplete="new-password" placeholder="Mot de passe (8+ caractères)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm" />
        {info && <p className="text-sm text-primary">{info}</p>}
        <button disabled={loading} className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">
          {loading ? "Création…" : "Créer mon compte"}
        </button>
        <p className="text-center text-sm text-muted-foreground">
          Déjà un compte ? <Link to="/login" search={{ redirect: safeRedirect }} className="text-primary underline">Se connecter</Link>
        </p>
      </form>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.49h4.84a4.14 4.14 0 01-1.8 2.71v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/>
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.32A9 9 0 009 18z"/>
      <path fill="#FBBC05" d="M3.97 10.71A5.41 5.41 0 013.68 9c0-.59.1-1.17.29-1.71V4.96H.96A9 9 0 000 9c0 1.45.35 2.82.96 4.04l3.01-2.33z"/>
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A9 9 0 009 0 9 9 0 00.96 4.96l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z"/>
    </svg>
  );
}
