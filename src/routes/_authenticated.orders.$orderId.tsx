import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { getOrderDetail } from "@/lib/delivery.functions";
import { resumeOrderPayment } from "@/lib/payment-recovery.functions";
import { StripePaymentForm } from "@/components/site/StripePaymentForm";
import { deliveryStatusLabel, orderStatusLabel } from "@/lib/delivery";
import { useCart } from "@/store/cart";
import { getPublicCatalog } from "@/lib/catalogue.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/orders/$orderId")({
  loader: () => getPublicCatalog(),
  head: () => ({
    meta: [
      { title: "Détail de commande — INNTIME" },
      { name: "description", content: "Articles, paiement, préparation et livraison de votre commande INNTIME." },
      { property: "og:title", content: "Détail de commande — INNTIME" },
      { property: "og:description", content: "Suivez votre commande de gâteau du four à votre porte." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OrderDetailPage,
});

function OrderDetailPage() {
  const { products } = Route.useLoaderData();
  const { orderId } = Route.useParams();
  const navigate = useNavigate();
  const fetchDetail = useServerFn(getOrderDetail);
  const { add } = useCart();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let disposed = false;
    let inFlight = false;
    let terminal = false;

    const refresh = async () => {
      if (disposed || inFlight || terminal) return;
      inFlight = true;
      try {
        const next = await fetchDetail({ data: { order_id: orderId } });
        if (disposed) return;
        setData(next);
        setError(null);
        // The timeline no longer changes once a final order state is reached.
        terminal = ["delivered", "cancelled", "refunded", "failed_delivery"].includes(next.order.status);
      } catch (e) {
        if (!disposed) setError((prev) => prev ?? (e instanceof Error ? e.message : String(e)));
      } finally {
        inFlight = false;
      }
    };

    void refresh();
    const id = setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 10_000);
    return () => { disposed = true; clearInterval(id); };
  }, [fetchDetail, orderId]);

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl">Commande introuvable</h1>
        <p className="mt-3 text-sm text-muted-foreground">Cette commande n'existe pas ou ne vous appartient pas.</p>
        <Link to="/account" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Mon compte</Link>
      </div>
    );
  }
  if (!data) return <div className="mx-auto max-w-3xl px-4 py-16 text-sm text-muted-foreground">Chargement…</div>;

  const { order, items, bakery, delivery, payment, events } = data;

  const reorder = () => {
    let added = 0;
    let unavailable = 0;
    for (const item of items) {
      const product = products.find((candidate) => candidate.id === item.product_id);
      if (!product) { unavailable += 1; continue; }
      const variant = product.variants.find((candidate) => candidate.size === item.variant_snapshot);
      if (!variant) { unavailable += 1; continue; }
      add({
        productId: product.id,
        cakeSlug: product.slug,
        name: product.name,
        bakeryId: product.bakeryId,
        bakerySlug: product.bakerySlug,
        variantId: variant.id,
        size: variant.size,
        price: variant.price,
        unitPriceSnapshot: variant.price,
        qty: item.quantity,
        image: product.image ?? "",
        modifiers: [],
      });
      added += 1;
    }
    if (added > 0) void navigate({ to: "/cart" });
    if (unavailable > 0) toast.warning(`${unavailable} article(s) ne sont plus disponibles au même format et ont été ignorés.`);
    if (added === 0) toast.error("Aucun article de cette commande n'est actuellement disponible.");
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">Commande</p>
      <h1 className="font-display text-4xl">#{order.short_ref}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {new Date(order.created_at).toLocaleString("fr-CA")}{bakery?.name ? ` · ${bakery.name}` : ""}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">Paiement et préparation actualisés automatiquement toutes les 10 secondes pendant votre visite.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Stat label="Paiement" value={paymentStatusLabel(payment?.status, order.status)} />
        <Stat label="Pâtisserie" value={orderStatusLabel(order.status)} />
        <Stat label="Livraison" value={deliveryStatusLabel(delivery?.status)} />
      </div>

      {(order.status === "pending_payment" || order.status === "payment_failed") && (
        <PaymentRecoverySection key={order.id} orderId={order.id} />
      )}

      {delivery?.is_test && (
        <p className="mt-3 rounded-xl bg-muted px-4 py-2 text-xs text-muted-foreground">
          Livraison en mode test — le coursier réel n'est pas encore activé.
        </p>
      )}

      <h2 className="mt-10 font-display text-xl">Articles</h2>
      <ul className="mt-3 divide-y divide-border rounded-2xl border border-border bg-card">
        {items.map((it: any) => (
          <li key={it.id} className="flex justify-between gap-4 p-4 text-sm">
            <div>
              <p className="font-medium">{it.name_snapshot}</p>
              <p className="text-xs text-muted-foreground">{it.variant_snapshot ?? "Format standard"} · ×{it.quantity}</p>
              {it.modifiers?.length > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {it.modifiers.map((m: any) => `${m.label_snapshot}${m.quantity > 1 ? `×${m.quantity}` : ""}`).join(", ")}
                </p>
              )}
              {it.message && <p className="mt-1 text-xs italic">« {it.message} »</p>}
            </div>
            <p className="font-semibold">{((it.unit_price_cents * it.quantity) / 100).toFixed(2)} $</p>
          </li>
        ))}
      </ul>

      <dl className="mt-4 space-y-1.5 rounded-2xl border border-border bg-card p-4 text-sm">
        <Row k="Sous-total" v={order.subtotal_cents} />
        <Row k="Livraison" v={order.delivery_fee_cents} />
        <Row k="Frais de service" v={order.service_fee_cents} />
        <Row k="Taxes" v={order.tax_cents} />
        {order.tip_cents > 0 && <Row k="Pourboire" v={order.tip_cents} />}
        {order.discount_cents > 0 && <Row k="Rabais" v={-order.discount_cents} />}
        <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
          <dt>Total</dt><dd>{(order.total_cents / 100).toFixed(2)} {order.currency}</dd>
        </div>
      </dl>

      <h2 className="mt-10 font-display text-xl">Livraison</h2>
      <div className="mt-3 rounded-2xl border border-border bg-card p-4 text-sm">
        <p>{order.delivery_address ?? "—"}</p>
        {order.delivery_notes && <p className="mt-1 text-xs text-muted-foreground">{order.delivery_notes}</p>}
        {delivery?.eta && <p className="mt-2">Arrivée estimée : {new Date(delivery.eta).toLocaleString("fr-CA")}</p>}
        {delivery?.failure_reason && <p className="mt-2 text-destructive">{delivery.failure_reason}</p>}
        {order.tracking_token && (
          <Link to="/track/$token" params={{ token: order.tracking_token }} className="mt-3 inline-block text-primary underline">
            Page de suivi publique
          </Link>
        )}
      </div>

      <h2 className="mt-10 font-display text-xl">Chronologie</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {events.length === 0 && <li className="text-muted-foreground">Aucun évènement.</li>}
        {events.map((e: any) => (
          <li key={e.id} className="flex justify-between gap-3 rounded-xl border border-border bg-card p-3">
            <span>{orderStatusLabel(e.to_status) !== "—" ? orderStatusLabel(e.to_status) : e.event_type}</span>
            <span className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString("fr-CA")}</span>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-wrap gap-3">
        <button onClick={reorder} className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
          Recommander
        </button>
        <Link to="/contact" className="rounded-full border border-border px-6 py-3 text-sm font-semibold">
          Besoin d'aide ?
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}
function Row({ k, v }: { k: string; v: number }) {
  return <div className="flex justify-between"><dt className="text-muted-foreground">{k}</dt><dd>{(v / 100).toFixed(2)} $</dd></div>;
}

function paymentStatusLabel(paymentStatus: string | null | undefined, orderStatus: string): string {
  if (["paid", "vendor_pending", "preparing", "ready_for_pickup",
    "courier_requested", "courier_assigned", "picked_up", "delivered"].includes(orderStatus)) return "Confirmé";
  if (orderStatus === "refunded") return "Remboursé";
  if (paymentStatus === "succeeded") return "Confirmation en cours";
  if (paymentStatus === "failed" || orderStatus === "payment_failed") return "Paiement refusé";
  if (paymentStatus === "processing") return "Vérification en cours";
  return "En attente";
}

function PaymentRecoverySection({ orderId }: { orderId: string }) {
  const recover = useServerFn(resumeOrderPayment);
  const [loading, setLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("idle");
  const [message, setMessage] = useState<string | null>(null);

  const retry = async () => {
    if (loading) return;
    setLoading(true);
    setMessage(null);
    try {
      const result = await recover({ data: { order_id: orderId } });
      setStatus(result.status);
      setClientSecret(result.status === "ready" ? result.client_secret : null);
      if (result.status === "not_configured") setMessage("Le paiement sécurisé n'est pas encore activé. Contactez notre équipe.");
      if (result.status === "not_payable") setMessage("La commande n'est plus payable. Consultez son état actualisé.");
      if (result.status === "unavailable") setMessage("Ce paiement ne peut plus être repris automatiquement. Contactez notre équipe.");
      if (result.status === "processing") setMessage("Le paiement a été transmis à Stripe. Attendez sa confirmation officielle.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Impossible de reprendre le paiement pour le moment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section aria-label="Reprise du paiement" className="mt-5 rounded-2xl border border-border bg-card p-5 shadow-card">
      <h2 className="font-display text-xl">Finaliser le paiement</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Tant que Stripe n'a pas confirmé votre paiement, la préparation ne commence pas.
        Vous pouvez reprendre le même paiement sans créer de nouvelle commande.
      </p>
      {!clientSecret && status !== "processing" && (
        <button
          type="button"
          onClick={() => void retry()}
          disabled={loading}
          className="mt-4 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        >
          {loading ? "Vérification sécurisée…" : "Reprendre mon paiement"}
        </button>
      )}
      {message && <p role="status" className="mt-3 text-sm text-muted-foreground">{message}</p>}
      {clientSecret && status === "ready" && (
        <StripePaymentForm
          clientSecret={clientSecret}
          orderId={orderId}
          onSubmitted={() => {
            setClientSecret(null);
            setStatus("processing");
            setMessage("Paiement transmis. Le statut se mettra à jour après validation par Stripe.");
          }}
        />
      )}
    </section>
  );
}
