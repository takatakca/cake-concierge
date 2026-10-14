import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { logAuthEvent } from "@/lib/auth-log.functions";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nouveau mot de passe — INNTIME" },
      { name: "description", content: "Choisissez un nouveau mot de passe pour votre compte INNTIME." },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const nav = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Supabase emits PASSWORD_RECOVERY when the user lands from a recovery link.
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    // Also unblock if a session already exists (recovery hash already consumed).
    supabase.auth.getSession().then(({ data: s }) => {
      if (s.session) setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { toast.error("Minimum 8 caractères"); return; }
    if (password !== confirm) { toast.error("Les mots de passe ne correspondent pas"); return; }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    void logAuthEvent({ data: { event_type: "password.reset_completed", success: !error, metadata: error ? { message: error.message } : {} } }).catch(() => {});
    if (error) { toast.error("Mise à jour impossible", { description: error.message }); return; }
    toast.success("Mot de passe mis à jour");
    nav({ to: "/account" });
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-3xl">Nouveau mot de passe</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {ready ? "Choisissez un mot de passe sécurisé." : "Validation du lien en cours…"}
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card">
        <input type="password" required minLength={8} autoComplete="new-password" placeholder="Nouveau mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} disabled={!ready} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm disabled:opacity-50" />
        <input type="password" required minLength={8} autoComplete="new-password" placeholder="Confirmer le mot de passe" value={confirm} onChange={(e) => setConfirm(e.target.value)} disabled={!ready} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm disabled:opacity-50" />
        <button disabled={!ready || loading} className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">
          {loading ? "Mise à jour…" : "Mettre à jour"}
        </button>
      </form>
    </div>
  );
}
