import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { logAuthEvent } from "@/lib/auth-log.functions";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/login")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Connexion — Sucré" },
      { name: "description", content: "Connectez-vous à votre compte Sucré avec Google, email, ou lien magique." },
    ],
  }),
  component: LoginPage,
});

type Mode = "password" | "magic";

function LoginPage() {
  const nav = useNavigate();
  const { redirect } = useSearch({ from: "/login" });
  const safeRedirect = redirect && redirect.startsWith("/") ? redirect : "/account";

  const [mode, setMode] = useState<Mode>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [magicSent, setMagicSent] = useState(false);

  const onGoogle = async () => {
    setGoogleLoading(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}${safeRedirect}`,
    });
    if (result.error) {
      setGoogleLoading(false);
      const msg = result.error.message || "";
      const cancelled = /cancel|closed|popup/i.test(msg);
      if (!cancelled) {
        toast.error("Connexion Google échouée", { description: msg });
        void logAuthEvent({ data: { event_type: "oauth.google.failed", success: false, metadata: { message: msg } } }).catch(() => {});
      }
      return;
    }
    if (result.redirected) return;
    void logAuthEvent({ data: { event_type: "oauth.google.success", success: true } }).catch(() => {});
    nav({ to: safeRedirect });
  };

  const onPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    void logAuthEvent({ data: { event_type: "signin.password", identifier: email, success: !error, metadata: error ? { message: error.message } : {} } }).catch(() => {});
    if (error) {
      toast.error("Connexion impossible", { description: error.message });
      return;
    }
    toast.success("Bienvenue !");
    nav({ to: safeRedirect });
  };

  const onPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error("Connexion impossible", { description: error.message });
      return;
    }
    toast.success("Bienvenue !");
    nav({ to: safeRedirect });
  };

  const onMagic = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}${safeRedirect}` },
    });
    setLoading(false);
    if (error) {
      toast.error("Envoi du lien impossible", { description: error.message });
      return;
    }
    setMagicSent(true);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-3xl">Connexion</h1>
      <p className="mt-2 text-sm text-muted-foreground">Accédez à votre compte Sucré.</p>

      <button
        onClick={onGoogle}
        disabled={googleLoading}
        className="mt-8 flex w-full items-center justify-center gap-3 rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold shadow-sm transition hover:bg-muted disabled:opacity-50"
      >
        <GoogleIcon />
        {googleLoading ? "Redirection…" : "Continuer avec Google"}
      </button>

      <Link
        to="/login/phone"
        search={{ redirect: safeRedirect }}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold shadow-sm transition hover:bg-muted"
      >
        📱 Continuer avec le téléphone
      </Link>

      <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
        <div className="h-px flex-1 bg-border" /> ou <div className="h-px flex-1 bg-border" />
      </div>

      <div className="flex rounded-full bg-muted p-1 text-sm">
        <button
          onClick={() => { setMode("password"); setMagicSent(false); }}
          className={`flex-1 rounded-full px-4 py-2 transition ${mode === "password" ? "bg-background shadow-sm" : "text-muted-foreground"}`}
        >Mot de passe</button>
        <button
          onClick={() => { setMode("magic"); setMagicSent(false); }}
          className={`flex-1 rounded-full px-4 py-2 transition ${mode === "magic" ? "bg-background shadow-sm" : "text-muted-foreground"}`}
        >Lien magique</button>
      </div>

      {mode === "password" ? (
        <form onSubmit={onPassword} className="mt-6 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card">
          <input type="email" required autoComplete="email" placeholder="Courriel" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm" />
          <input type="password" required autoComplete="current-password" placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm" />
          <button disabled={loading} className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {loading ? "Connexion…" : "Se connecter"}
          </button>
          <div className="flex items-center justify-between text-sm">
            <Link to="/forgot-password" className="text-muted-foreground underline">Mot de passe oublié ?</Link>
            <Link to="/signup" search={{ redirect: safeRedirect }} className="text-primary underline">Créer un compte</Link>
          </div>
        </form>
      ) : magicSent ? (
        <div className="mt-6 rounded-2xl border border-border bg-card p-6 text-center shadow-card">
          <p className="font-display text-xl">Vérifiez votre boîte courriel</p>
          <p className="mt-2 text-sm text-muted-foreground">Nous avons envoyé un lien de connexion à <span className="font-medium text-foreground">{email}</span>.</p>
          <button onClick={() => setMagicSent(false)} className="mt-4 text-sm text-primary underline">Renvoyer</button>
        </div>
      ) : (
        <form onSubmit={onMagic} className="mt-6 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card">
          <input type="email" required autoComplete="email" placeholder="Courriel" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm" />
          <button disabled={loading} className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {loading ? "Envoi…" : "Recevoir un lien magique"}
          </button>
          <p className="text-center text-xs text-muted-foreground">Un lien à usage unique sera envoyé à votre courriel.</p>
        </form>
      )}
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
