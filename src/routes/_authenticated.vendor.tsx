import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { vendorListOrders, vendorUpdateOrder } from "@/lib/delivery.functions";
import { deliveryStatusLabel, orderStatusLabel } from "@/lib/delivery";

export const Route = createFileRoute("/_authenticated/vendor")({
  head: () => ({
    meta: [
      { title: "Espace pâtissier — INNTIME" },
      { name: "description", content: "Gérez vos commandes, la préparation et la remise au coursier." },
    ],
  }),
  component: VendorPage,
});

type Bakery = { id: string; name: string; slug: string; area: string | null };
type Order = {
  id: string; status: string; total_cents: number; created_at: string;
  customer_name: string | null; delivery_address: string | null; scheduled_for: string | null; paid_at: string | null;
};

type ActionKey =
  | "accept" | "reject" | "preparing" | "ready"
  | "courier_requested" | "courier_assigned" | "picked_up" | "delivered" | "failed";

const ACTION_LABEL: Record<ActionKey, string> = {
  accept: "Accepter",
  reject: "Refuser",
  preparing: "En préparation",
  ready: "Prête pour ramassage",
  courier_requested: "Coursier demandé",
  courier_assigned: "Coursier assigné",
  picked_up: "Récupérée par le coursier",
  delivered: "Livrée",
  failed: "Échec de livraison",
};

/** Client-side mirror of the server rules — the server remains the source of truth. */
function availableActions(order: Order, deliveryStatus: string | undefined, manualDeliveryAllowed: boolean): ActionKey[] {
  const s = order.status;
  const actions: ActionKey[] = [];
  if (["vendor_pending", "paid"].includes(s)) {
    actions.push("accept");
    if (!order.paid_at) actions.push("reject");
  }
  if (s === "preparing") {
    actions.push("preparing", "ready");
    if (!order.paid_at) actions.push("reject");
  }
  if (s === "vendor_pending") actions.push("preparing");
  const finished = ["delivered", "cancelled"].includes(deliveryStatus ?? "");
  if (manualDeliveryAllowed && deliveryStatus && !finished) {
    if (["delivery_pending", "quote_received", "courier_requested"].includes(deliveryStatus)) actions.push("courier_requested");
    if (["courier_requested", "courier_assigned", "courier_arriving"].includes(deliveryStatus)) actions.push("courier_assigned", "picked_up");
    if (["picked_up", "in_transit"].includes(deliveryStatus)) actions.push("delivered");
    actions.push("failed");
  }
  return Array.from(new Set(actions));
}

function VendorPage() {
  const { user, isVendor, isAdmin, loading } = useAuth();
  const listOrders = useServerFn(vendorListOrders);
  const updateOrder = useServerFn(vendorUpdateOrder);
  const [bakeries, setBakeries] = useState<Bakery[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [deliveries, setDeliveries] = useState<Record<string, string>>({});
  const [manualDeliveries, setManualDeliveries] = useState<Record<string, boolean>>({});
  const [activeBakery, setActiveBakery] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      if (isAdmin) {
        const { data } = await supabase.from("bakeries").select("id,name,slug,area");
        setBakeries((data ?? []) as Bakery[]);
        if (data && data.length > 0) setActiveBakery((prev) => prev ?? data[0].id);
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
      if (dedup.length > 0) setActiveBakery((prev) => prev ?? dedup[0].id);
    })();
  }, [user, isAdmin]);

  const refresh = useCallback(async () => {
    if (!activeBakery) return;
    try {
      const res = await listOrders({ data: { bakery_id: activeBakery } });
      setOrders(res.orders as Order[]);
      setDeliveries(res.deliveries as Record<string, string>);
      setManualDeliveries(res.manual_delivery as Record<string, boolean>);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [activeBakery, listOrders]);

  useEffect(() => { void refresh(); }, [refresh]);

  const run = async (orderId: string, action: ActionKey) => {
    setBusy(`${orderId}:${action}`);
    setError(null);
    setNotice(null);
    try {
      const res = await updateOrder({ data: { order_id: orderId, action, reason: null } });
      const r = res as { dispatched?: boolean; delivery?: unknown; error?: string };
      if (action === "ready") {
        setNotice(r.dispatched
          ? "Coursier réel demandé auprès d'Uber Direct."
          : "Livraison créée en mode local — le dispatch réel est désactivé (ENABLE_UBER_DIRECT=false).");
      }
      if (r.error) setError(r.error);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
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

          {error && <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
          {notice && <p className="mt-4 rounded-xl border border-border bg-accent/40 p-3 text-sm">{notice}</p>}

          <div className="mt-8 flex items-center justify-between">
            <h2 className="font-display text-xl">Commandes</h2>
            <button onClick={() => void refresh()} className="rounded-full border border-border px-4 py-1.5 text-xs font-semibold">Rafraîchir</button>
          </div>

          {orders.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Aucune commande pour le moment.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {orders.map((o) => {
                const dStatus = deliveries[o.id];
                const actions = availableActions(o, dStatus, manualDeliveries[o.id] === true);
                return (
                  <div key={o.id} className="rounded-2xl border border-border bg-card p-4 shadow-card">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">#{o.id.slice(0, 8).toUpperCase()} — {o.customer_name ?? "Client"}</p>
                        <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("fr-CA")}</p>
                        {o.delivery_address && <p className="mt-1 text-xs">{o.delivery_address}</p>}
                        {o.scheduled_for && <p className="mt-1 text-xs text-primary">Pour le {new Date(o.scheduled_for).toLocaleString("fr-CA")}</p>}
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{(o.total_cents / 100).toFixed(2)} CAD</p>
                        <p className="mt-1 text-xs text-muted-foreground">{orderStatusLabel(o.status)}</p>
                        <p className="text-xs text-muted-foreground">Livraison : {deliveryStatusLabel(dStatus)}</p>
                        {dStatus && manualDeliveries[o.id] !== true && (
                          <p className="text-xs text-muted-foreground">Statut mis à jour par le transporteur.</p>
                        )}
                        {!o.paid_at && <p className="mt-1 text-xs text-destructive">Paiement non confirmé</p>}
                        {o.paid_at && ["vendor_pending", "paid", "preparing"].includes(o.status) && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Annulation d'une commande payée : contactez le soutien pour le remboursement.
                          </p>
                        )}
                      </div>
                    </div>

                    {actions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
                        {actions.map((a) => (
                          <button
                            key={a}
                            onClick={() => void run(o.id, a)}
                            disabled={busy !== null || (a === "ready" && !o.paid_at)}
                            title={a === "ready" && !o.paid_at ? "La commande doit être payée d'abord" : undefined}
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold disabled:opacity-40 ${
                              a === "reject" || a === "failed"
                                ? "border border-destructive/40 text-destructive"
                                : "bg-primary text-primary-foreground"
                            }`}
                          >
                            {busy === `${o.id}:${a}` ? "…" : ACTION_LABEL[a]}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
