import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CheckCircle2, Info } from "lucide-react";
import { cartTotal, lineSubtotal, useCart } from "@/store/cart";
import { PLACEHOLDER_IMAGE } from "@/data/mock";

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
  const subtotal = useMemo(() => cartTotal(lines), [lines]);
  const taxes = +(subtotal * 0.14975).toFixed(2);
  const deliveryEstimate = lines.length ? 8.5 : 0;
  const serviceFee = lines.length ? 1.5 : 0;
  const total = +(subtotal + taxes + deliveryEstimate + serviceFee).toFixed(2);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
        <p className="mt-4 text-sm">Le paiement Stripe sera activé dès que les clés seront fournies. Nous vous contacterons pour confirmer la livraison.</p>
        <Link to="/" className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Retour à l'accueil</Link>
      </div>
    );
  }

  const canSubmit = name.trim() && phone.trim() && address.trim() && !submitting;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      // Test-mode order capture: persist a local reference so the customer
      // sees a confirmation. Live Stripe + server-side order creation will
      // replace this branch once secrets are configured.
      const ref = `SUC-${Date.now().toString(36).toUpperCase()}`;
      const payload = {
        ref,
        created_at: new Date().toISOString(),
        customer: { name, phone, address, notes },
        lines: lines.map((l) => ({
          slug: l.cakeSlug,
          name: l.name,
          size: l.size,
          qty: l.qty,
          unit_price: l.price,
          modifiers: l.modifiers ?? [],
          line_total: lineSubtotal(l),
        })),
        totals: { subtotal, taxes, deliveryEstimate, serviceFee, total },
      };
      try {
        const prev = JSON.parse(localStorage.getItem("sucre.demo_orders") ?? "[]");
        localStorage.setItem("sucre.demo_orders", JSON.stringify([payload, ...prev].slice(0, 25)));
      } catch {
        // ignore storage failures — confirmation still shows
      }
      clear();
      setOrderRef(ref);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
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
            Le paiement Stripe sera branché dès que les clés seront fournies. Votre commande sera enregistrée localement à titre de démonstration.
          </p>
        </div>
      </div>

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
