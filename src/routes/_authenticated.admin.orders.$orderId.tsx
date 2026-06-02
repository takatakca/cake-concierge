import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/admin/orders/$orderId")({
  head: () => ({ meta: [{ title: "Commande — Admin" }] }),
  component: OrderDetail,
});

function OrderDetail() {
  const { orderId } = Route.useParams();
  const { isAdmin, isSupport, loading } = useAuth();
  const [order, setOrder] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [refunds, setRefunds] = useState<any[]>([]);

  useEffect(() => {
    if (!isAdmin && !isSupport) return;
    Promise.all([
      supabase.from("orders").select("*").eq("id", orderId).maybeSingle(),
      supabase.from("order_items").select("*").eq("order_id", orderId),
      supabase.from("payments").select("*").eq("order_id", orderId).order("created_at", { ascending: false }),
      supabase.from("payment_attempts").select("*").eq("order_id", orderId).order("created_at", { ascending: false }),
      supabase.from("order_events").select("*").eq("order_id", orderId).order("created_at", { ascending: false }),
      supabase.from("refunds").select("*").eq("order_id", orderId).order("created_at", { ascending: false }),
    ]).then(([o, i, p, a, e, r]) => {
      setOrder(o.data); setItems(i.data ?? []); setPayments(p.data ?? []);
      setAttempts(a.data ?? []); setEvents(e.data ?? []); setRefunds(r.data ?? []);
    });
  }, [orderId, isAdmin, isSupport]);

  if (loading) return <div className="mx-auto max-w-5xl px-4 py-12">Chargement…</div>;
  if (!isAdmin && !isSupport) return <div className="mx-auto max-w-2xl px-4 py-14 text-center">Accès réservé.</div>;
  if (!order) return <div className="mx-auto max-w-5xl px-4 py-12">Commande introuvable.</div>;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-8">
      <div>
        <Link to="/admin" className="text-sm text-muted-foreground hover:underline">← Admin</Link>
        <h1 className="font-display text-3xl mt-2">Commande #{order.id.slice(0, 8)}</h1>
        <p className="text-sm text-muted-foreground">{new Date(order.created_at).toLocaleString("fr-CA")} • {order.status}</p>
      </div>

      <Section title="Résumé">
        <Grid>
          <Field label="Total" value={`${(order.total_cents / 100).toFixed(2)} ${order.currency}`} />
          <Field label="Sous-total" value={`${(order.subtotal_cents / 100).toFixed(2)}`} />
          <Field label="Taxes" value={`${(order.tax_cents / 100).toFixed(2)}`} />
          <Field label="Livraison" value={`${(order.delivery_fee_cents / 100).toFixed(2)}`} />
          <Field label="Service" value={`${(order.service_fee_cents / 100).toFixed(2)}`} />
          <Field label="Pourboire" value={`${(order.tip_cents / 100).toFixed(2)}`} />
          <Field label="Client" value={order.customer_name ?? "—"} />
          <Field label="Téléphone" value={order.customer_phone ?? "—"} />
          <Field label="Adresse" value={order.delivery_address ?? "—"} />
          <Field label="PaymentIntent" value={order.stripe_payment_intent_id ?? "—"} />
        </Grid>
      </Section>

      <Section title={`Articles (${items.length})`}>
        <Table rows={items.map(i => [i.name_snapshot + (i.variant_snapshot ? ` — ${i.variant_snapshot}` : ""), `×${i.quantity}`, `${(i.unit_price_cents/100).toFixed(2)}`])} cols={["Article","Qté","Prix"]} />
      </Section>

      <Section title="Chronologie">
        <div className="space-y-2">
          {events.length === 0 && <p className="text-sm text-muted-foreground">Aucun événement.</p>}
          {events.map(e => (
            <div key={e.id} className="rounded-lg border border-border p-3 text-sm">
              <div className="flex justify-between">
                <span className="font-medium">{e.event_type}</span>
                <span className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString("fr-CA")}</span>
              </div>
              <p className="text-xs text-muted-foreground">{e.from_status ?? "—"} → {e.to_status ?? "—"}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title={`Paiements (${payments.length})`}>
        <Table cols={["Statut","Montant","Méthode","Reçu"]} rows={payments.map(p => [p.status, `${(p.amount_cents/100).toFixed(2)}`, p.payment_method_type ?? "—", p.receipt_url ? "✓" : "—"])} />
      </Section>

      <Section title={`Tentatives (${attempts.length})`}>
        <Table cols={["Statut","Montant","Erreur"]} rows={attempts.map(a => [a.status, `${(a.amount_cents/100).toFixed(2)}`, a.failure_message ?? "—"])} />
      </Section>

      <Section title={`Remboursements (${refunds.length})`}>
        <Table cols={["Statut","Montant","Raison"]} rows={refunds.map(r => [r.status, `${(r.amount_cents/100).toFixed(2)}`, r.reason ?? "—"])} />
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section><h2 className="font-display text-xl mb-3">{title}</h2>{children}</section>;
}
function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2 rounded-2xl border border-border bg-card p-4">{children}</div>;
}
function Field({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs text-muted-foreground">{label}</p><p className="text-sm font-medium break-words">{value}</p></div>;
}
function Table({ cols, rows }: { cols: string[]; rows: (string | number)[][] }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">Aucun.</p>;
  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/40"><tr>{cols.map(c => <th key={c} className="px-3 py-2 text-left font-medium">{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-t border-border">{r.map((c, j) => <td key={j} className="px-3 py-2">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
