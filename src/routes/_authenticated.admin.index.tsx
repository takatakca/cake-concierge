import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({
    meta: [
      { title: "Tableau de bord admin — INNTIME" },
      { name: "description", content: "Vue d'ensemble des commandes, pâtisseries et produits." },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const [stats, setStats] = useState({ orders: 0, bakeries: 0, products: 0 });
  const [recent, setRecent] = useState<Array<{ id: string; status: string; total_cents: number; created_at: string }>>([]);

  useEffect(() => {
    Promise.all([
      supabase.from("orders").select("id", { count: "exact", head: true }),
      supabase.from("bakeries").select("id", { count: "exact", head: true }),
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("orders").select("id,status,total_cents,created_at").order("created_at", { ascending: false }).limit(20),
    ]).then(([o, b, p, r]) => {
      setStats({ orders: o.count ?? 0, bakeries: b.count ?? 0, products: p.count ?? 0 });
      setRecent((r.data ?? []) as never);
    });
  }, []);

  return (
    <>
      <h1 className="mt-6 font-display text-3xl">Tableau de bord</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {([["Commandes", stats.orders], ["Pâtisseries", stats.bakeries], ["Produits", stats.products]] as const).map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-border bg-card p-6 shadow-card">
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
    </>
  );
}
