import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Créer un compte — Sucré" }, { name: "description", content: "Créez votre compte Sucré pour commander vos pâtisseries préférées." }] }),
  component: SignupPage,
});

function SignupPage() {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null); setInfo(null); setLoading(true);
    const { error, data } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: name },
        emailRedirectTo: `${window.location.origin}/account`,
      },
    });
    setLoading(false);
    if (error) { setErr(error.message); return; }
    if (data.session) nav({ to: "/account" });
    else setInfo("Vérifiez votre boîte courriel pour confirmer votre adresse.");
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="font-display text-3xl">Créer un compte</h1>
      <p className="mt-2 text-sm text-muted-foreground">Suivez vos commandes et payez plus rapidement.</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card">
        <input required placeholder="Nom complet" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm" />
        <input type="email" required placeholder="Courriel" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm" />
        <input type="password" required minLength={8} placeholder="Mot de passe (8+ caractères)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm" />
        {err && <p className="text-sm text-destructive">{err}</p>}
        {info && <p className="text-sm text-primary">{info}</p>}
        <button disabled={loading} className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">
          {loading ? "Création…" : "Créer mon compte"}
        </button>
        <p className="text-center text-sm text-muted-foreground">
          Déjà un compte ? <Link to="/login" className="text-primary underline">Se connecter</Link>
        </p>
      </form>
    </div>
  );
}
