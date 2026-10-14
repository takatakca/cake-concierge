import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useState } from "react";
import { adminDeliveriesList } from "@/lib/delivery.functions";
import { deliveryStatusLabel, DELIVERY_STATUSES } from "@/lib/delivery";

export const Route = createFileRoute("/_authenticated/admin/deliveries/")({
  head: () => ({
    meta: [
      { title: "Livraisons — Admin INNTIME" },
      { name: "description", content: "Suivi opérationnel des livraisons, coursiers et estimations." },
    ],
  }),
  component: AdminDeliveriesPage,
});

type Row = {
  id: string;
  order_id: string;
  provider: string;
  is_test: boolean;
  status: string | null;
  fee_cents: number | null;
  eta: string | null;
  created_at: string;
  failure_reason: string | null;
  uber_delivery_id: string | null;
  quote_id: string | null;
};

const SINCE_OPTIONS = [
  { key: "all", label: "Toutes dates" },
  { key: "24h", label: "24 h" },
  { key: "7d", label: "7 jours" },
] as const;

function AdminDeliveriesPage() {
  const list = useServerFn(adminDeliveriesList);
  const [rows, setRows] = useState<Row[]>([]);
  const [orders, setOrders] = useState<Record<string, { status: string; customer_name: string | null; total_cents: number }>>({});
  const [integration, setIntegration] = useState<{ credentials_configured: boolean; dispatch_enabled: boolean; webhook_configured: boolean } | null>(null);
  const [status, setStatus] = useState("");
  const [provider, setProvider] = useState("");
  const [since, setSince] = useState<(typeof SINCE_OPTIONS)[number]["key"]>("all");
  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const sinceIso =
        since === "24h" ? new Date(Date.now() - 86_400_000).toISOString()
        : since === "7d" ? new Date(Date.now() - 7 * 86_400_000).toISOString()
        : null;
      const res = await list({ data: { status: status || null, provider: provider || null, since: sinceIso, order_id: orderId.trim() || null } });
      setRows(res.deliveries as Row[]);
      const map: Record<string, { status: string; customer_name: string | null; total_cents: number }> = {};
      for (const o of res.orders as any[]) map[o.id] = { status: o.status, customer_name: o.customer_name, total_cents: o.total_cents };
      setOrders(map);
      setIntegration(res.integration);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [list, status, provider, since, orderId]);

  useEffect(() => { void load(); }, [load]);

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl">Livraisons</h1>
        {integration && (
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge ok={integration.credentials_configured} label={integration.credentials_configured ? "Uber configuré" : "Uber non configuré"} />
            <Badge ok={integration.dispatch_enabled} label={integration.dispatch_enabled ? "Dispatch actif" : "Dispatch désactivé"} />
            <Badge ok={integration.webhook_configured} label={integration.webhook_configured ? "Webhook configuré" : "Webhook non configuré"} />
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-1.5">
          <option value="">Tous les statuts</option>
          {DELIVERY_STATUSES.map((s) => <option key={s} value={s}>{deliveryStatusLabel(s)}</option>)}
        </select>
        <select value={provider} onChange={(e) => setProvider(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-1.5">
          <option value="">Tous les fournisseurs</option>
          <option value="uber_direct">Uber Direct</option>
          <option value="test">Test</option>
        </select>
        <select value={since} onChange={(e) => setSince(e.target.value as never)} className="rounded-lg border border-border bg-background px-3 py-1.5">
          {SINCE_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
        </select>
        <input
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          placeholder="Réf. commande"
          className="rounded-lg border border-border bg-background px-3 py-1.5"
        />
        <button onClick={() => void load()} className="rounded-lg bg-primary px-4 py-1.5 font-semibold text-primary-foreground">Filtrer</button>
      </div>

      {error && <p className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

      <div className="mt-6 divide-y divide-border rounded-2xl border border-border bg-card">
        {loading && <p className="p-6 text-sm text-muted-foreground">Chargement…</p>}
        {!loading && rows.length === 0 && <p className="p-6 text-sm text-muted-foreground">Aucune livraison.</p>}
        {rows.map((d) => (
          <Link
            key={d.id}
            to="/admin/deliveries/$deliveryId"
            params={{ deliveryId: d.id }}
            className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-muted/40"
          >
            <div>
              <p className="font-medium">
                #{d.order_id.slice(0, 8).toUpperCase()} — {orders[d.order_id]?.customer_name ?? "Client"}
              </p>
              <p className="text-xs text-muted-foreground">
                {new Date(d.created_at).toLocaleString("fr-CA")} · {d.provider}{d.is_test ? " (test)" : ""}
                {d.uber_delivery_id ? ` · ${d.uber_delivery_id}` : ""}
              </p>
              {d.failure_reason && <p className="mt-1 text-xs text-destructive">{d.failure_reason}</p>}
            </div>
            <div className="text-right text-sm">
              <p className="font-semibold">{deliveryStatusLabel(d.status)}</p>
              <p className="text-xs text-muted-foreground">
                {d.fee_cents != null ? `${(d.fee_cents / 100).toFixed(2)} CAD` : "—"}
                {d.eta ? ` · ETA ${new Date(d.eta).toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" })}` : ""}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}

function Badge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className={`rounded-full px-3 py-1 ${ok ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{label}</span>
  );
}
