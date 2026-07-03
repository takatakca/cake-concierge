import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — Sucré" }] }),
  component: AdminPage,
});

function AdminPage() {
  const { isAdmin, loading } = useAuth();
  const [stats, setStats] = useState({ orders: 0, bakeries: 0, products: 0 });
  const [recent, setRecent] = useState<Array<{ id: string; status: string; total_cents: number; created_at: string }>>([]);

  useEffect(() => {
    if (!isAdmin) return;
    Promise.all([
      supabase.from("orders").select("id", { count: "exact", head: true }),
      supabase.from("bakeries").select("id", { count: "exact", head: true }),
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("orders").select("id,status,total_cents,created_at").order("created_at", { ascending: false }).limit(20),
    ]).then(([o, b, p, r]) => {
      setStats({ orders: o.count ?? 0, bakeries: b.count ?? 0, products: p.count ?? 0 });
      setRecent((r.data ?? []) as never);
    });
  }, [isAdmin]);

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12">Chargement…</div>;
  if (!isAdmin) {
    return <div className="mx-auto max-w-2xl px-4 py-14 text-center"><h1 className="font-display text-3xl">Accès réservé</h1><p className="mt-2 text-muted-foreground">Cet espace est réservé aux administrateurs.</p></div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-3xl">Tableau de bord</h1>
      <nav className="mt-4 flex flex-wrap gap-2 text-sm">
        <Link to="/admin/payments" className="rounded-full border border-border px-3 py-1.5">Paiements</Link>
        <Link to="/admin/refunds" className="rounded-full border border-border px-3 py-1.5">Remboursements</Link>
        <Link to="/admin/disputes" className="rounded-full border border-border px-3 py-1.5">Litiges</Link>
        <Link to="/admin/webhooks" className="rounded-full border border-border px-3 py-1.5">Webhooks</Link>
        <Link to="/admin/security" className="rounded-full border border-border px-3 py-1.5">Sécurité</Link>
        <Link to="/admin/images" className="rounded-full border border-border px-3 py-1.5">Images produits</Link>
        <Link to="/admin/system/checkout-test" className="rounded-full border border-border px-3 py-1.5">QA Checkout</Link>
      </nav>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[["Commandes", stats.orders], ["Pâtisseries", stats.bakeries], ["Produits", stats.products]].map(([k, v]) => (
          <div key={k as string} className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <p className="text-sm text-muted-foreground">{k}</p>
            <p className="mt-1 font-display text-3xl">{v}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 font-display text-xl">Commandes récentes</h2>
      <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
        {recent.length === 0 && <p className="p-6 text-sm text-muted-foreground">Aucune commande.</p>}
        {recent.map((o) => (
          <Link key={o.id} to="/admin/orders/$orderId" params={{ orderId: o.id }} className="flex items-center justify-between p-4 hover:bg-muted/40">
            <div>
              <p className="font-medium">#{o.id.slice(0, 8)}</p>
              <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("fr-CA")}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{(o.total_cents / 100).toFixed(2)} CAD</p>
              <p className="text-xs text-muted-foreground">{o.status}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
