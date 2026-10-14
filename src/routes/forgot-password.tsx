import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { logAuthEvent } from "@/lib/auth-log.functions";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Mot de passe oublié — INNTIME" },
      { name: "description", content: "Réinitialisez votre mot de passe INNTIME." },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    void logAuthEvent({ data: { event_type: "password.reset_requested", identifier: email.trim(), success: !error, metadata: error ? { message: error.message } : {} } }).catch(() => {});
    if (error) { toast.error("Envoi impossible", { description: error.message }); return; }
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-3xl">Mot de passe oublié</h1>
      <p className="mt-2 text-sm text-muted-foreground">Nous vous enverrons un lien pour le réinitialiser.</p>

      {sent ? (
        <div className="mt-8 rounded-2xl border border-border bg-card p-6 text-center shadow-card">
          <p className="font-display text-xl">Lien envoyé</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Si un compte existe pour <span className="font-medium text-foreground">{email}</span>, vous recevrez un courriel sous peu.
          </p>
          <Link to="/login" className="mt-6 inline-flex text-sm text-primary underline">Retour à la connexion</Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card">
          <input type="email" required autoComplete="email" placeholder="Votre courriel" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm" />
          <button disabled={loading} className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {loading ? "Envoi…" : "Envoyer le lien"}
          </button>
          <p className="text-center text-sm text-muted-foreground">
            <Link to="/login" className="text-primary underline">Retour à la connexion</Link>
          </p>
        </form>
      )}
    </div>
  );
}
