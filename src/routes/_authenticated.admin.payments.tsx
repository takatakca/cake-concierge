import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/admin/payments")({
  head: () => ({ meta: [{ title: "Paiements — Admin INNTIME" }] }),
  component: PaymentsPage,
});

type Row = {
  id: string;
  order_id: string;
  stripe_payment_intent_id: string | null;
  status: string;
  amount_cents: number;
  currency: string;
  failure_code: string | null;
  failure_message: string | null;
  created_at: string;
};

function PaymentsPage() {
  const { isSupport, loading } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!isSupport) return;
    supabase
      .from("payments")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200)
      .then(({ data }) => setRows((data ?? []) as Row[]));
  }, [isSupport]);

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12">Chargement…</div>;
  if (!isSupport)
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 text-center">
        <h1 className="font-display text-3xl">Accès réservé</h1>
      </div>
    );

  const filtered = rows.filter(
    (r) =>
      !q ||
      r.order_id.includes(q) ||
      r.stripe_payment_intent_id?.includes(q) ||
      r.status.includes(q),
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-12">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Paiements</h1>
          <p className="mt-2 text-sm text-muted-foreground">200 derniers enregistrements Stripe.</p>
        </div>
        <div className="flex gap-2 text-sm">
          <Link to="/admin/refunds" className="rounded-full border border-border px-3 py-1.5">Remboursements</Link>
          <Link to="/admin/disputes" className="rounded-full border border-border px-3 py-1.5">Litiges</Link>
          <Link to="/admin/webhooks" className="rounded-full border border-border px-3 py-1.5">Webhooks</Link>
        </div>
      </div>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Rechercher par commande, payment intent, statut…"
        className="w-full rounded-xl border border-border bg-card px-4 py-2 text-sm"
      />

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Commande</th>
              <th className="px-4 py-2">PaymentIntent</th>
              <th className="px-4 py-2">Statut</th>
              <th className="px-4 py-2 text-right">Montant</th>
              <th className="px-4 py-2">Erreur</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">Aucun paiement.</td></tr>
            )}
            {filtered.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2 whitespace-nowrap text-xs">{new Date(r.created_at).toLocaleString("fr-CA")}</td>
                <td className="px-4 py-2 font-mono text-xs">{r.order_id.slice(0, 8)}</td>
                <td className="px-4 py-2 font-mono text-xs">{r.stripe_payment_intent_id?.slice(0, 18) ?? "—"}</td>
                <td className="px-4 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${
                    r.status === "succeeded" ? "bg-green-100 text-green-800"
                    : r.status === "failed" ? "bg-red-100 text-red-800"
                    : "bg-amber-100 text-amber-800"
                  }`}>{r.status}</span>
                </td>
                <td className="px-4 py-2 text-right">{(r.amount_cents / 100).toFixed(2)} {r.currency}</td>
                <td className="px-4 py-2 text-xs text-muted-foreground">{r.failure_message ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
