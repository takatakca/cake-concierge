import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { CheckCircle2, Info } from "lucide-react";
import { cartPricingSummary, lineSubtotal, useCart } from "@/store/cart";
import { PLACEHOLDER_IMAGE } from "@/data/mock";
import { prepareCheckout } from "@/lib/checkout.functions";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Caisse — Sucré" },
      { name: "description", content: "Finalisez votre commande de gâteaux livrés le jour même." },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const navigate = useNavigate();
  const { lines, clear } = useCart();
  const { user, loading: authLoading } = useAuth();
  const prepareCheckoutFn = useServerFn(prepareCheckout);
  const { subtotal, taxes, deliveryEstimate, serviceFee, total } = useMemo(() => cartPricingSummary(lines), [lines]);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [stripeConfigured, setStripeConfigured] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canPrepareServerCheckout = lines.length > 0 && lines.every((line) => line.productId && line.variantId && line.bakeryId);

  if (lines.length === 0 && !orderRef) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl">Votre panier est vide</h1>
        <p className="mt-2 text-sm text-muted-foreground">Ajoutez un gâteau avant de passer à la caisse.</p>
        <Link to="/cakes" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Voir les gâteaux</Link>
      </div>
    );
  }

  if (orderRef) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 font-display text-3xl">Commande enregistrée</h1>
        <p className="mt-2 text-sm text-muted-foreground">Référence : <span className="font-mono">{orderRef}</span></p>
        {serverTotal != null && <p className="mt-2 text-sm text-muted-foreground">Total validé serveur : {(serverTotal / 100).toFixed(2)} CAD</p>}
        <p className="mt-4 text-sm font-medium">
          {stripeConfigured
            ? "Intention de paiement créée. Le module de paiement sécurisé peut maintenant être affiché."
            : "Paiement test prêt — Stripe n’est pas encore configuré."}
        </p>
        <Link to="/" className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Retour à l'accueil</Link>
      </div>
    );
  }

  const canSubmit = name.trim() && phone.trim() && address.trim() && !submitting && !authLoading && !!user && canPrepareServerCheckout;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const response = await prepareCheckoutFn({ data: {
        bakery_id: lines[0].bakeryId,
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        delivery_address: address.trim(),
        delivery_notes: notes.trim() || null,
        scheduled_for: null,
        tip_cents: 0,
        idempotency_key: `checkout-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        items: lines.map((line) => ({
          product_id: line.productId,
          variant_id: line.variantId,
          quantity: line.qty,
          message: line.message ?? null,
          modifiers: (line.modifiers ?? [])
            .filter((modifier) => modifier.id && modifier.qty > 0)
            .map((modifier) => ({ id: modifier.id, qty: modifier.qty })),
        })),
      } });
      clear();
      setOrderRef(response.order_id);
      setServerTotal(response.total_cents);
      setStripeConfigured(response.stripe_configured ?? false);
    } catch (err) {
      setError(readableCheckoutError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-4xl">Caisse</h1>

      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-border bg-accent/40 p-4 text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <p className="font-medium">Mode test — paiement en attente d'activation</p>
          <p className="mt-1 text-muted-foreground">
            La caisse valide maintenant le panier côté serveur. Si Stripe n'est pas configuré, une confirmation de test claire sera affichée.
          </p>
        </div>
      </div>

      {!user && !authLoading && (
        <div className="mt-4 rounded-2xl border border-border bg-card p-4 text-sm">
          Connectez-vous pour finaliser une commande validée côté serveur. <Link to="/login" className="font-semibold text-primary">Se connecter</Link>
        </div>
      )}

      {!canPrepareServerCheckout && (
        <div className="mt-4 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          Certains articles du panier datent d'une ancienne version. Retirez-les puis ajoutez-les à nouveau pour passer à la caisse.
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <form onSubmit={submit} className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-card">
          <h2 className="font-display text-xl">Coordonnées et livraison</h2>
          <Field label="Nom complet">
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} className="input" />
          </Field>
          <Field label="Téléphone">
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={40} className="input" />
          </Field>
          <Field label="Adresse de livraison">
            <input value={address} onChange={(e) => setAddress(e.target.value)} required maxLength={500} className="input" />
          </Field>
          <Field label="Notes (optionnel)">
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={500} className="input" />
          </Field>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Enregistrement…" : "Confirmer la commande (mode test)"}
          </button>
          <button
            type="button"
            onClick={() => navigate({ to: "/cart" })}
            className="block w-full text-center text-xs text-muted-foreground hover:text-foreground"
          >
            Retour au panier
          </button>
        </form>

        <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-card">
          <h2 className="font-display text-2xl">Récapitulatif</h2>
          <ul className="mt-4 space-y-3">
            {lines.map((l) => (
              <li key={l.id} className="flex gap-3 text-sm">
                <img
                  src={l.image || PLACEHOLDER_IMAGE}
                  alt={l.name}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMAGE; }}
                  className="h-14 w-14 rounded-lg object-cover bg-muted"
                />
                <div className="flex-1">
                  <p className="font-medium leading-tight">{l.name}</p>
                  <p className="text-xs text-muted-foreground">{l.size} · ×{l.qty}</p>
                  {l.modifiers && l.modifiers.length > 0 && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {l.modifiers.map((m) => `${m.label}${m.qty > 1 ? `×${m.qty}` : ""}`).join(", ")}
                    </p>
                  )}
                </div>
                <p className="text-sm font-semibold">{lineSubtotal(l).toFixed(2)} $</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            <Row k="Sous-total" v={`${subtotal.toFixed(2)} $`} />
            <Row k="Taxes (TPS + TVQ)" v={`${taxes.toFixed(2)} $`} />
            <Row k="Livraison Uber Direct (est.)" v={`${deliveryEstimate.toFixed(2)} $`} />
            <Row k="Frais de service" v={`${serviceFee.toFixed(2)} $`} />
            <div className="mt-3 flex justify-between border-t border-border pt-3 text-base font-semibold">
              <dt>Total</dt><dd>{total.toFixed(2)} $</dd>
            </div>
          </dl>
        </aside>
      </div>

      <style>{`
        .input { width:100%; border-radius: 0.75rem; border:1px solid hsl(var(--border)); background: hsl(var(--card)); padding: 0.6rem 0.9rem; font-size: 0.875rem; outline: none; }
        .input:focus { border-color: hsl(var(--primary)); }
      `}</style>
    </div>
  );
}

function readableCheckoutError(err: unknown) {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.toLowerCase().includes("unauthorized") || raw.toLowerCase().includes("authorization")) {
    return "Connectez-vous puis réessayez. La caisse doit valider votre panier côté serveur.";
  }
  if (raw.toLowerCase().includes("invalid variant") || raw.toLowerCase().includes("product unavailable") || raw.toLowerCase().includes("bakery unavailable")) {
    return "Un article du panier n’est plus valide. Retirez-le puis ajoutez-le à nouveau depuis la fiche produit.";
  }
  if (raw.toLowerCase().includes("permission denied") || raw.toLowerCase().includes("row-level security")) {
    return "La validation serveur du panier est bloquée par les règles d’accès. Réessayez dans un instant.";
  }
  return raw || "Une erreur est survenue pendant la préparation de la commande.";
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between"><dt className="text-muted-foreground">{k}</dt><dd>{v}</dd></div>;
}
