import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({ meta: [{ title: "Mon compte — INNTIME" }, { name: "description", content: "Vos commandes et préférences." }] }),
  component: AccountPage,
});

type Order = {
  id: string;
  status: string;
  total_cents: number;
  currency: string;
  created_at: string;
  bakery_id: string;
};

function AccountPage() {
  const { user, roles, signOut } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("orders")
      .select("id,status,total_cents,currency,created_at,bakery_id")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setOrders((data ?? []) as Order[]);
        setLoading(false);
      });
  }, [user]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Mon compte</h1>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          {roles.length > 0 && (
            <div className="mt-2 flex gap-1.5">
              {roles.map((r) => (
                <span key={r} className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">{r}</span>
              ))}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          {roles.includes("vendor") && <Link to="/vendor" className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium">Espace pâtissier</Link>}
          {roles.includes("admin") && <Link to="/admin" className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium">Admin</Link>}
          <button onClick={() => signOut()} className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium">Se déconnecter</button>
        </div>
      </div>

      <h2 className="mt-10 font-display text-xl">Mes commandes</h2>
      {loading ? (
        <p className="mt-4 text-sm text-muted-foreground">Chargement…</p>
      ) : orders.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Aucune commande pour l'instant. <Link to="/cakes" className="text-primary underline">Découvrir le menu</Link>.
        </p>
      ) : (
        <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
          {orders.map((o) => (
            <div key={o.id} className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium">#{o.id.slice(0, 8)}</p>
                <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("fr-CA")}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{(o.total_cents / 100).toFixed(2)} {o.currency}</p>
                <p className="text-xs text-muted-foreground">{o.status}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
