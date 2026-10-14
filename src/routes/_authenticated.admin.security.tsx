import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/admin/security")({
  head: () => ({ meta: [{ title: "Sécurité — Admin INNTIME" }] }),
  component: SecurityPage,
});

type OtpAttempt = {
  id: string;
  identifier: string;
  attempt_type: string;
  ip_address: string | null;
  success: boolean;
  created_at: string;
};

type AuthEvent = {
  id: string;
  user_id: string | null;
  event_type: string;
  identifier: string | null;
  ip_address: string | null;
  success: boolean;
  created_at: string;
};

function SecurityPage() {
  const { isSupport, loading } = useAuth();
  const [otp, setOtp] = useState<OtpAttempt[]>([]);
  const [events, setEvents] = useState<AuthEvent[]>([]);

  useEffect(() => {
    if (!isSupport) return;
    void Promise.all([
      supabase.from("otp_attempts").select("*").order("created_at", { ascending: false }).limit(100),
      supabase.from("auth_events").select("*").order("created_at", { ascending: false }).limit(100),
    ]).then(([o, e]) => {
      setOtp((o.data ?? []) as OtpAttempt[]);
      setEvents((e.data ?? []) as AuthEvent[]);
    });
  }, [isSupport]);

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-12">Chargement…</div>;
  if (!isSupport) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 text-center">
        <h1 className="font-display text-3xl">Accès réservé</h1>
        <p className="mt-2 text-muted-foreground">Réservé aux administrateurs et au support.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-12">
      <div>
        <h1 className="font-display text-3xl">Sécurité &amp; logs auth</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Surveillance des tentatives OTP et des événements d'authentification.
        </p>
      </div>

      <section>
        <h2 className="font-display text-xl">Tentatives OTP (100 dernières)</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2">Identifiant</th>
                <th className="px-4 py-2">Type</th>
                <th className="px-4 py-2">IP</th>
                <th className="px-4 py-2">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {otp.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">Aucune tentative enregistrée.</td></tr>
              )}
              {otp.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2 whitespace-nowrap text-xs">{new Date(r.created_at).toLocaleString("fr-CA")}</td>
                  <td className="px-4 py-2 font-mono text-xs">{r.identifier}</td>
                  <td className="px-4 py-2 text-xs">{r.attempt_type}</td>
                  <td className="px-4 py-2 font-mono text-xs">{r.ip_address ?? "—"}</td>
                  <td className="px-4 py-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${r.success ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {r.success ? "succès" : "échec"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl">Événements d'authentification (100 derniers)</h2>
        <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2">Événement</th>
                <th className="px-4 py-2">Utilisateur</th>
                <th className="px-4 py-2">Identifiant</th>
                <th className="px-4 py-2">IP</th>
                <th className="px-4 py-2">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {events.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">Aucun événement enregistré.</td></tr>
              )}
              {events.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2 whitespace-nowrap text-xs">{new Date(r.created_at).toLocaleString("fr-CA")}</td>
                  <td className="px-4 py-2 text-xs">{r.event_type}</td>
                  <td className="px-4 py-2 font-mono text-xs">{r.user_id?.slice(0, 8) ?? "—"}</td>
                  <td className="px-4 py-2 font-mono text-xs">{r.identifier ?? "—"}</td>
                  <td className="px-4 py-2 font-mono text-xs">{r.ip_address ?? "—"}</td>
                  <td className="px-4 py-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${r.success ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {r.success ? "ok" : "échec"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
