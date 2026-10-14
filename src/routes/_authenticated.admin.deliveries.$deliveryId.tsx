import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState } from "react";
import { adminDeliveryById, adminRetryDelivery, adminCancelDelivery } from "@/lib/delivery.functions";
import { deliveryStatusLabel, orderStatusLabel } from "@/lib/delivery";

export const Route = createFileRoute("/_authenticated/admin/deliveries/$deliveryId")({
  head: () => ({
    meta: [
      { title: "Détail livraison — Admin INNTIME" },
      { name: "description", content: "Détail opérationnel d'une livraison : ETA, évènements et charge utile fournisseur." },
    ],
  }),
  component: AdminDeliveryDetail,
});

function AdminDeliveryDetail() {
  const { deliveryId } = Route.useParams();
  const fetchDetail = useServerFn(adminDeliveryById);
  const retry = useServerFn(adminRetryDelivery);
  const cancel = useServerFn(adminCancelDelivery);

  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showRaw, setShowRaw] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData(await fetchDetail({ data: { delivery_id: deliveryId } }));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [fetchDetail, deliveryId]);

  useEffect(() => { void load(); }, [load]);

  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  if (error && !data) return <p className="mt-8 text-sm text-destructive">{error}</p>;
  if (!data) return <p className="mt-8 text-sm text-muted-foreground">Chargement…</p>;

  const { delivery, order, bakery, quote, events, integration } = data;
  const terminal = ["delivered", "cancelled"].includes(delivery.status ?? "");

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/admin/deliveries" className="text-xs text-muted-foreground hover:text-foreground">← Toutes les livraisons</Link>
          <h1 className="font-display text-3xl">Livraison #{String(delivery.order_id).slice(0, 8).toUpperCase()}</h1>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className={`rounded-full px-3 py-1 ${integration.credentials_configured ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
            {integration.credentials_configured ? "Uber configuré" : "Uber non configuré"}
          </span>
          <span className={`rounded-full px-3 py-1 ${integration.dispatch_enabled ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
            {integration.dispatch_enabled ? "Dispatch actif" : "Dispatch désactivé"}
          </span>
        </div>
      </div>

      {error && <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card title="Livraison">
          <KV k="Statut" v={deliveryStatusLabel(delivery.status)} />
          <KV k="Fournisseur" v={`${delivery.provider}${delivery.is_test ? " (test)" : ""}`} />
          <KV k="ID fournisseur" v={delivery.uber_delivery_id ?? "—"} />
          <KV k="Quote id" v={delivery.quote_id ?? "—"} />
          <KV k="Frais" v={delivery.fee_cents != null ? `${(delivery.fee_cents / 100).toFixed(2)} CAD` : "—"} />
          <KV k="ETA" v={delivery.eta ? new Date(delivery.eta).toLocaleString("fr-CA") : "—"} />
          <KV k="Coursier" v={delivery.courier_name ?? "—"} />
          <KV k="Échec" v={delivery.failure_reason ?? "—"} />
          <KV k="Suivi" v={delivery.tracking_url ?? "—"} />
        </Card>

        <Card title="Commande">
          <KV k="Référence" v={`#${String(delivery.order_id).slice(0, 8).toUpperCase()}`} />
          <KV k="Statut" v={orderStatusLabel(order?.status)} />
          <KV k="Client" v={order?.customer_name ?? "—"} />
          <KV k="Total" v={order ? `${(order.total_cents / 100).toFixed(2)} ${order.currency}` : "—"} />
          <KV k="Ramassage" v={bakery?.pickup_address ?? bakery?.name ?? "—"} />
          <KV k="Livraison" v={order?.delivery_address ?? "—"} />
          {order && (
            <Link to="/admin/orders/$orderId" params={{ orderId: order.id }} className="mt-2 inline-block text-xs text-primary underline">
              Voir la commande
            </Link>
          )}
        </Card>
      </div>

      {quote && (
        <Card title="Estimation" className="mt-4">
          <KV k="Fournisseur" v={`${quote.provider}${quote.is_test ? " (test)" : ""}`} />
          <KV k="Frais" v={`${(quote.fee_cents / 100).toFixed(2)} ${quote.currency}`} />
          <KV k="Expire" v={new Date(quote.expires_at).toLocaleString("fr-CA")} />
          <KV k="Ramassage" v={quote.pickup_address} />
          <KV k="Dépôt" v={quote.dropoff_address} />
        </Card>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          disabled={busy || terminal}
          onClick={() => act(() => retry({ data: { order_id: delivery.order_id } }))}
          className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          Relancer la livraison
        </button>
        <button
          disabled={busy || terminal}
          onClick={() => act(() => cancel({ data: { order_id: delivery.order_id, reason: "annulée depuis l'admin" } }))}
          className="rounded-full border border-destructive/40 px-4 py-2 text-sm font-semibold text-destructive disabled:opacity-50"
        >
          Annuler la livraison
        </button>
        {terminal && <p className="self-center text-xs text-muted-foreground">Livraison terminée — actions désactivées.</p>}
      </div>

      <h2 className="mt-10 font-display text-xl">Chronologie</h2>
      <ol className="mt-3 space-y-2">
        {events.length === 0 && <p className="text-sm text-muted-foreground">Aucun évènement.</p>}
        {events.map((e: any) => (
          <li key={e.id} className="rounded-xl border border-border bg-card p-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="font-medium">{e.event_type}</span>
              <span className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString("fr-CA")}</span>
            </div>
            {e.status && <p className="text-xs text-muted-foreground">{deliveryStatusLabel(e.status)}</p>}
          </li>
        ))}
      </ol>

      <h2 className="mt-10 font-display text-xl">Charge utile fournisseur</h2>
      <button onClick={() => setShowRaw((v) => !v)} className="mt-2 rounded-full border border-border px-3 py-1.5 text-xs">
        {showRaw ? "Masquer" : "Afficher"} le JSON brut
      </button>
      {showRaw && (
        <pre className="mt-3 max-h-96 overflow-auto rounded-xl border border-border bg-muted/40 p-4 text-xs">
          {JSON.stringify(delivery.raw ?? { info: "aucune charge utile" }, null, 2)}
        </pre>
      )}
    </>
  );
}

function Card({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-border bg-card p-5 shadow-card ${className}`}>
      <h2 className="font-display text-lg">{title}</h2>
      <dl className="mt-3 space-y-1.5 text-sm">{children}</dl>
    </section>
  );
}
function KV({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="max-w-[60%] break-words text-right">{v}</dd>
    </div>
  );
}
