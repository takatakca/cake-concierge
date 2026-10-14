import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { getTrackingByToken, type TrackingPayload } from "@/lib/delivery.functions";
import { deliveryStatusLabel, orderStatusLabel } from "@/lib/delivery";

export const Route = createFileRoute("/track/$token")({
  head: () => ({
    meta: [
      { title: "Suivi de votre gâteau — INNTIME" },
      { name: "description", content: "Suivez en direct la préparation et la livraison de votre commande de gâteau." },
      { property: "og:title", content: "Suivi de livraison — INNTIME" },
      { property: "og:description", content: "Préparation, coursier et heure d'arrivée estimée en temps réel." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TrackPage,
});

const STEPS = [
  { key: "paid", label: "Commande confirmée" },
  { key: "preparing", label: "En préparation" },
  { key: "ready_for_pickup", label: "Prête pour ramassage" },
  { key: "courier_assigned", label: "Coursier en route" },
  { key: "picked_up", label: "Gâteau récupéré" },
  { key: "delivered", label: "Livré" },
];

const STEP_ORDER: Record<string, number> = {
  pending_payment: -1, payment_failed: -1,
  paid: 0, vendor_pending: 0, accepted: 1, preparing: 1,
  ready_for_pickup: 2, courier_requested: 3, courier_assigned: 3,
  picked_up: 4, out_for_delivery: 4, delivered: 5,
};

function TrackPage() {
  const { token } = Route.useParams();
  const fetchTracking = useServerFn(getTrackingByToken);
  const [data, setData] = useState<TrackingPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const run = () =>
      fetchTracking({ data: { token } })
        .then((res) => { if (alive) { setData(res); setError(null); } })
        .catch((e) => { if (alive) setError(e instanceof Error ? e.message : String(e)); });
    void run();
    const timer = setInterval(run, 30_000);
    return () => { alive = false; clearInterval(timer); };
  }, [fetchTracking, token]);

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Lien de suivi invalide</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Ce lien de suivi n'est plus valide ou a expiré. Vérifiez le lien reçu par courriel ou contactez-nous.
        </p>
        <Link to="/contact" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Nous contacter</Link>
      </div>
    );
  }

  if (!data) return <div className="mx-auto max-w-xl px-4 py-20 text-center text-sm text-muted-foreground">Chargement du suivi…</div>;

  const step = STEP_ORDER[data.order.status] ?? 0;
  const failed = ["cancelled", "refunded", "failed_delivery"].includes(data.order.status);
  const eta = data.delivery?.eta ? new Date(data.delivery.eta) : null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">Suivi de commande</p>
      <h1 className="font-display text-4xl">#{data.order.short_ref}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {data.bakery?.name ? `Préparé par ${data.bakery.name}` : "Préparation en cours"}
        {data.bakery?.area ? ` · ${data.bakery.area}` : ""}
      </p>

      <div className={`mt-6 rounded-2xl border p-5 ${failed ? "border-destructive/40 bg-destructive/10" : "border-border bg-card"}`}>
        <p className="font-display text-2xl">{orderStatusLabel(data.order.status)}</p>
        <p className="mt-1 text-sm text-muted-foreground">Livraison : {deliveryStatusLabel(data.delivery?.status)}</p>
        {data.delivery?.is_test && (
          <p className="mt-2 inline-block rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
            Livraison en mode test — aucun coursier réel n'est encore assigné.
          </p>
        )}
        {eta && !failed && (
          <p className="mt-3 text-sm">
            Arrivée estimée : <strong>{eta.toLocaleString("fr-CA", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "long" })}</strong>
          </p>
        )}
        {data.delivery?.courier_name && !data.delivery.is_test && (
          <p className="mt-1 text-sm">Coursier : {data.delivery.courier_name}</p>
        )}
        {data.delivery?.tracking_url && (
          <a href={data.delivery.tracking_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            Suivre le coursier
          </a>
        )}
        {failed && (
          <p className="mt-3 text-sm">
            Cette commande a été {data.order.status === "cancelled" ? "annulée" : data.order.status === "refunded" ? "remboursée" : "signalée en échec de livraison"}.
            Notre équipe vous contacte rapidement.
          </p>
        )}
      </div>

      <ol className="mt-8 space-y-3">
        {STEPS.map((s, i) => {
          const done = !failed && i <= step;
          return (
            <li key={s.key} className="flex items-center gap-3">
              <span className={`h-3 w-3 rounded-full ${done ? "bg-primary" : "bg-muted"}`} />
              <span className={done ? "font-medium" : "text-muted-foreground"}>{s.label}</span>
            </li>
          );
        })}
      </ol>

      {data.order.delivery_address && (
        <p className="mt-8 text-sm text-muted-foreground">Adresse de livraison : {data.order.delivery_address}</p>
      )}

      <h2 className="mt-10 font-display text-xl">Historique</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {data.events.length === 0 && <li className="text-muted-foreground">Aucun évènement pour le moment.</li>}
        {data.events.map((e) => (
          <li key={e.id} className="flex justify-between gap-3 rounded-xl border border-border bg-card p-3">
            <span>{deliveryStatusLabel(e.status) !== "—" ? deliveryStatusLabel(e.status) : e.event_type}</span>
            <span className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString("fr-CA")}</span>
          </li>
        ))}
      </ul>

      <p className="mt-10 text-xs text-muted-foreground">
        Une question ? <Link to="/contact" className="text-primary underline">Contactez notre équipe</Link>.
      </p>
    </div>
  );
}
