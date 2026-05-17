import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/vendor")({
  head: () => ({ meta: [{ title: "Espace pâtissier — Sucré" }] }),
  component: VendorPage,
});

type Bakery = { id: string; name: string; slug: string; area: string | null };
type Order = {
  id: string; status: string; total_cents: number; created_at: string;
  customer_name: string | null; delivery_address: string | null; scheduled_for: string | null;
};

const STATUSES = ["pending_payment","paid","accepted","preparing","ready_for_pickup","out_for_delivery","delivered","cancelled","refunded"] as const;

function VendorPage() {
  const { user, isVendor, isAdmin, loading } = useAuth();
  const [bakeries, setBakeries] = useState<Bakery[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeBakery, setActiveBakery] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      if (isAdmin) {
        const { data } = await supabase.from("bakeries").select("id,name,slug,area");
        setBakeries((data ?? []) as Bakery[]);
        if (data && data.length > 0 && !activeBakery) setActiveBakery(data[0].id);
        return;
      }
      const [owned, staff] = await Promise.all([
        supabase.from("bakeries").select("id,name,slug,area").eq("owner_id", user.id),
        supabase.from("bakery_staff").select("bakery_id").eq("user_id", user.id),
      ]);
      const staffIds = (staff.data ?? []).map((r) => r.bakery_id);
      const { data: staffBakeries } = staffIds.length
        ? await supabase.from("bakeries").select("id,name,slug,area").in("id", staffIds)
        : { data: [] as Bakery[] };
      const merged = [...((owned.data ?? []) as Bakery[]), ...((staffBakeries ?? []) as Bakery[])];
      const dedup = Array.from(new Map(merged.map((b) => [b.id, b])).values());
      setBakeries(dedup);
      if (dedup.length > 0 && !activeBakery) setActiveBakery(dedup[0].id);
    })();
  }, [user, isAdmin]);

  useEffect(() => {
    if (!activeBakery) return;
    supabase
      .from("orders")
      .select("id,status,total_cents,created_at,customer_name,delivery_address,scheduled_for")
      .eq("bakery_id", activeBakery)
      .order("created_at", { ascending: false })
      .then(({ data }) => setOrders((data ?? []) as Order[]));
  }, [activeBakery]);

  const updateStatus = async (orderId: string, status: string) => {
    await supabase.from("orders").update({ status: status as typeof STATUSES[number] }).eq("id", orderId);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12">Chargement…</div>;
  if (!isVendor && !isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 text-center">
        <h1 className="font-display text-3xl">Espace pâtissier</h1>
        <p className="mt-3 text-muted-foreground">Votre compte n'est pas encore activé comme pâtissier. <Link to="/for-bakeries" className="text-primary underline">Devenir partenaire</Link>.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="font-display text-3xl">Espace pâtissier</h1>

      {bakeries.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">Aucune succursale assignée à votre compte.</p>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-2">
            {bakeries.map((b) => (
              <button
                key={b.id}
                onClick={() => setActiveBakery(b.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium ${activeBakery === b.id ? "bg-primary text-primary-foreground" : "border border-border bg-card"}`}
              >
                {b.name}
              </button>
            ))}
          </div>

          <h2 className="mt-8 font-display text-xl">Commandes</h2>
          {orders.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Aucune commande pour le moment.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="rounded-2xl border border-border bg-card p-4 shadow-card">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">#{o.id.slice(0, 8)} — {o.customer_name ?? "Client"}</p>
                      <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("fr-CA")}</p>
                      {o.delivery_address && <p className="mt-1 text-xs">{o.delivery_address}</p>}
                      {o.scheduled_for && <p className="mt-1 text-xs text-primary">Pour le {new Date(o.scheduled_for).toLocaleString("fr-CA")}</p>}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{(o.total_cents / 100).toFixed(2)} CAD</p>
                      <select value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)} className="mt-2 rounded-lg border border-border bg-background px-2 py-1 text-xs">
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
