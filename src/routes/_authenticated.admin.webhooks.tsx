import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/admin/webhooks")({
  head: () => ({ meta: [{ title: "Webhooks — Admin INNTIME" }] }),
  component: WebhooksPage,
});

type Row = {
  id: string;
  provider: string;
  event_id: string | null;
  event_type: string | null;
  status: string;
  signature_valid: boolean;
  related_order_id: string | null;
  error: string | null;
  created_at: string;
};

function WebhooksPage() {
  const { isAdmin, loading } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    if (!isAdmin) return;
    supabase.from("webhook_events").select("*").order("created_at", { ascending: false }).limit(200)
      .then(({ data }) => setRows((data ?? []) as Row[]));
  }, [isAdmin]);

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12">Chargement…</div>;
  if (!isAdmin) return <div className="mx-auto max-w-2xl px-4 py-14 text-center"><h1 className="font-display text-3xl">Accès réservé</h1></div>;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-12">
      <div>
        <h1 className="font-display text-3xl">Webhooks</h1>
        <p className="mt-2 text-sm text-muted-foreground">Audit complet — Stripe, Uber Direct et autres fournisseurs.</p>
      </div>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Fournisseur</th>
              <th className="px-4 py-2">Type</th>
              <th className="px-4 py-2">Event ID</th>
              <th className="px-4 py-2">Sig.</th>
              <th className="px-4 py-2">Statut</th>
              <th className="px-4 py-2">Erreur</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 && <tr><td colSpan={7} className="px-4 py-6 text-center text-muted-foreground">Aucun événement webhook.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2 text-xs whitespace-nowrap">{new Date(r.created_at).toLocaleString("fr-CA")}</td>
                <td className="px-4 py-2 text-xs">{r.provider}</td>
                <td className="px-4 py-2 text-xs">{r.event_type ?? "—"}</td>
                <td className="px-4 py-2 font-mono text-xs">{r.event_id?.slice(0, 22) ?? "—"}</td>
                <td className="px-4 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${r.signature_valid ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                    {r.signature_valid ? "✓" : "✗"}
                  </span>
                </td>
                <td className="px-4 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${
                    r.status === "processed" ? "bg-green-100 text-green-800"
                    : r.status === "failed" || r.status === "rejected" ? "bg-red-100 text-red-800"
                    : "bg-amber-100 text-amber-800"
                  }`}>{r.status}</span>
                </td>
                <td className="px-4 py-2 text-xs text-muted-foreground">{r.error ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
