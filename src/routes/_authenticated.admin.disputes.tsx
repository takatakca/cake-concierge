import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/admin/disputes")({
  head: () => ({ meta: [{ title: "Litiges — Admin INNTIME" }] }),
  component: DisputesPage,
});

type Row = {
  id: string;
  order_id: string | null;
  stripe_dispute_id: string | null;
  amount_cents: number;
  status: string;
  reason: string | null;
  evidence_due_by: string | null;
  created_at: string;
};

function DisputesPage() {
  const { isSupport, loading } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    if (!isSupport) return;
    supabase.from("disputes").select("*").order("created_at", { ascending: false }).limit(200)
      .then(({ data }) => setRows((data ?? []) as Row[]));
  }, [isSupport]);

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12">Chargement…</div>;
  if (!isSupport) return <div className="mx-auto max-w-2xl px-4 py-14 text-center"><h1 className="font-display text-3xl">Accès réservé</h1></div>;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-12">
      <h1 className="font-display text-3xl">Litiges</h1>
      <p className="text-sm text-muted-foreground">Surveillance des chargebacks Stripe.</p>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Commande</th>
              <th className="px-4 py-2">Dispute Stripe</th>
              <th className="px-4 py-2 text-right">Montant</th>
              <th className="px-4 py-2">Motif</th>
              <th className="px-4 py-2">Statut</th>
              <th className="px-4 py-2">Échéance preuve</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 && <tr><td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">Aucun litige.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2 text-xs">{new Date(r.created_at).toLocaleString("fr-CA")}</td>
                <td className="px-4 py-2 font-mono text-xs">{r.order_id?.slice(0, 8) ?? "—"}</td>
                <td className="px-4 py-2 font-mono text-xs">{r.stripe_dispute_id?.slice(0, 18) ?? "—"}</td>
                <td className="px-4 py-2 text-right">{(r.amount_cents / 100).toFixed(2)} $</td>
                <td className="px-4 py-2 text-xs">{r.reason ?? "—"}</td>
                <td className="px-4 py-2 text-xs">{r.status}</td>
                <td className="px-4 py-2 text-xs">{r.evidence_due_by ? new Date(r.evidence_due_by).toLocaleDateString("fr-CA") : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
