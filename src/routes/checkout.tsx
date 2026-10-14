import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Info, RefreshCw } from "lucide-react";
import { cartPricingSummary, lineSubtotal, useCart } from "@/store/cart";
import { PLACEHOLDER_IMAGE } from "@/data/mock";
import { prepareCheckout } from "@/lib/checkout.functions";
import { getDeliveryQuote, type DeliveryQuoteResult } from "@/lib/delivery.functions";
import { CA_PROVINCES, formatAddress, validateAddress } from "@/lib/delivery";
import { useAuth } from "@/hooks/use-auth";
import { StripePaymentForm } from "@/components/site/StripePaymentForm";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Caisse — Sucré" },
      { name: "description", content: "Finalisez votre commande de gâteaux livrés le jour même, avec frais de livraison calculés en direct." },
      { property: "og:title", content: "Caisse — Sucré" },
      { property: "og:description", content: "Adresse, estimation de livraison et paiement sécurisé pour votre gâteau." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const navigate = useNavigate();
  const { lines } = useCart();
  const { user, loading: authLoading } = useAuth();
  const prepareCheckoutFn = useServerFn(prepareCheckout);
  const quoteFn = useServerFn(getDeliveryQuote);
  const { subtotal, serviceFee } = useMemo(() => cartPricingSummary(lines), [lines]);

  const [name, setName] = useState("");
  const [street, setStreet] = useState("");
  const [unit, setUnit] = useState("");
  const [city, setCity] = useState("Montréal");
  const [province, setProvince] = useState("QC");
  const [postal, setPostal] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});

  const [quote, setQuote] = useState<DeliveryQuoteResult | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const [submitting, setSubmitting] = useState(false);
  const idempotencyKey = useRef<string | null>(null);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [trackingToken, setTrackingToken] = useState<string | null>(null);
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [stripeConfigured, setStripeConfigured] = useState<boolean | null>(null);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canPrepareServerCheckout = lines.length > 0 && lines.every((l) => l.productId && l.variantId && l.bakeryId);
  const subtotalCents = Math.round(subtotal * 100);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const quoteExpired = quote ? Date.parse(quote.expires_at) <= now : false;
  const secondsLeft = quote ? Math.max(0, Math.round((Date.parse(quote.expires_at) - now) / 1000)) : 0;

  const requestQuote = useCallback(async () => {
    if (!user || lines.length === 0) return;
    const check = validateAddress({ street, unit: unit || null, city, province, postal_code: postal, country: "CA", phone, notes: notes || null });
    if (!check.ok) {
      setAddressErrors(check.errors);
      setQuoteError("Complétez l'adresse de livraison pour obtenir une estimation.");
      return;
    }
    setAddressErrors({});
    setQuoting(true);
    setQuoteError(null);
    try {
      const res = await quoteFn({
        data: { bakery_id: lines[0].bakeryId, order_value_cents: subtotalCents, requested_at: null, address: check.value },
      });
      setQuote(res);
    } catch (e) {
      setQuote(null);
      setQuoteError(e instanceof Error ? e.message : String(e));
    } finally {
      setQuoting(false);
    }
  }, [user, lines, street, unit, city, province, postal, phone, notes, quoteFn, subtotalCents]);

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
        <Info className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 font-display text-3xl">{paymentSubmitted ? "Paiement transmis — confirmation en cours" : "Commande créée — paiement en attente"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Référence : <span className="font-mono">{orderRef.slice(0, 8).toUpperCase()}</span></p>
        {serverTotal != null && <p className="mt-2 text-sm text-muted-foreground">Total validé serveur : {(serverTotal / 100).toFixed(2)} CAD</p>}
        <p className="mt-4 text-sm font-medium">
          {paymentSubmitted
            ? "Votre paiement a été transmis. La confirmation officielle vient du serveur, via le webhook Stripe signé."
            : stripeConfigured
              ? "Terminez le paiement sécurisé ci-dessous. La commande restera en attente tant que Stripe ne l'aura pas confirmé."
              : "Le paiement en ligne n’est pas configuré. Cette commande demeure un brouillon non payé et ne sera pas préparée."}
        </p>
        {stripeConfigured && clientSecret && !paymentSubmitted && (
          <StripePaymentForm clientSecret={clientSecret} orderId={orderRef} onSubmitted={() => setPaymentSubmitted(true)} />
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/orders/$orderId" params={{ orderId: orderRef }} className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Voir ma commande</Link>
          {trackingToken && (
            <Link to="/track/$token" params={{ token: trackingToken }} className="rounded-full border border-border px-6 py-3 text-sm font-semibold">Suivre la livraison</Link>
          )}
        </div>
      </div>
    );
  }

  const deliveryFee = quote ? quote.fee_cents / 100 : null;
  // The preview uses an indicative Quebec rate; final tax and fees are recalculated server-side.
  // Never show a definitive total before a valid delivery quote exists.
  const taxEstimate = Number(((subtotal + (deliveryFee ?? 0)) * 0.14975).toFixed(2));
  const displayedTotal = deliveryFee === null ? null : subtotal + taxEstimate + serviceFee + deliveryFee;
  const canSubmit =
    !!name.trim() && !!phone.trim() && !!street.trim() && !submitting && !authLoading && !!user &&
    canPrepareServerCheckout && !!quote && !quoteExpired;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !quote) return;
    const check = validateAddress({ street, unit: unit || null, city, province, postal_code: postal, country: "CA", phone, notes: notes || null });
    if (!check.ok) { setAddressErrors(check.errors); return; }
    setSubmitting(true);
    setError(null);
    try {
      const response = await prepareCheckoutFn({ data: {
        bakery_id: lines[0].bakeryId,
        customer_name: name.trim(),
        customer_phone: check.value.phone,
        delivery_address: formatAddress(check.value),
        delivery_notes: notes.trim() || null,
        scheduled_for: null,
        tip_cents: 0,
        delivery_quote_id: quote.quote_id,
        idempotency_key: (idempotencyKey.current ??= crypto.randomUUID()),
        items: lines.map((line) => ({
          product_id: line.productId,
          variant_id: line.variantId,
          quantity: line.qty,
          message: line.message ?? null,
          modifiers: (line.modifiers ?? [])
            .filter((m) => m.id && m.qty > 0)
            .map((m) => ({ id: m.id, qty: m.qty })),
        })),
      } });
      // Keep cart items until a verified payment succeeds; a PaymentIntent is not a payment.
      setOrderRef(response.order_id);
      setTrackingToken((response as { tracking_token?: string }).tracking_token ?? null);
      setServerTotal(response.total_cents);
      setStripeConfigured(response.stripe_configured ?? false);
      setClientSecret((response as { client_secret?: string | null }).client_secret ?? null);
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
            Les frais de livraison et le total sont calculés et validés côté serveur à partir d'une estimation signée.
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
          <Field label="Nom complet" error={undefined}>
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} className="input" />
          </Field>
          <Field label="Téléphone" error={addressErrors.phone}>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={40} placeholder="514 555 0123" className="input" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
            <Field label="Adresse (rue et numéro)" error={addressErrors.street}>
              <input value={street} onChange={(e) => setStreet(e.target.value)} required maxLength={200} className="input" />
            </Field>
            <Field label="App. (optionnel)" error={addressErrors.unit}>
              <input value={unit} onChange={(e) => setUnit(e.target.value)} maxLength={40} className="input" />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Ville" error={addressErrors.city}>
              <input value={city} onChange={(e) => setCity(e.target.value)} required maxLength={100} className="input" />
            </Field>
            <Field label="Province" error={addressErrors.province}>
              <select value={province} onChange={(e) => setProvince(e.target.value)} className="input">
                {CA_PROVINCES.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
              </select>
            </Field>
            <Field label="Code postal" error={addressErrors.postal_code}>
              <input value={postal} onChange={(e) => setPostal(e.target.value)} required maxLength={10} placeholder="H2X 1Y4" className="input" />
            </Field>
          </div>
          <Field label="Notes de livraison (optionnel)" error={addressErrors.notes}>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={500} className="input" />
          </Field>

          <div className="rounded-xl border border-border bg-background p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-medium">Estimation de livraison</p>
              <button
                type="button"
                onClick={() => void requestQuote()}
                disabled={quoting || !user}
                className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-1.5 text-xs font-semibold disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${quoting ? "animate-spin" : ""}`} />
                {quote ? "Rafraîchir l'estimation" : "Calculer la livraison"}
              </button>
            </div>
            {quoteError && <p className="mt-2 text-xs text-destructive">{quoteError}</p>}
            {quote && (
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p className="text-sm text-foreground">
                  Frais : <strong>{(quote.fee_cents / 100).toFixed(2)} {quote.currency.toUpperCase()}</strong>
                </p>
                {quote.dropoff_eta && (
                  <p>Arrivée estimée : {new Date(quote.dropoff_eta).toLocaleString("fr-CA", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "long" })}</p>
                )}
                {quote.pickup_eta && (
                  <p>Ramassage estimé : {new Date(quote.pickup_eta).toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" })}</p>
                )}
                <p className={quoteExpired ? "text-destructive" : ""}>
                  {quoteExpired
                    ? "Estimation expirée — rafraîchissez-la avant de confirmer."
                    : `Valide encore ${Math.floor(secondsLeft / 60)} min ${String(secondsLeft % 60).padStart(2, "0")} s`}
                </p>
                {quote.is_test && (
                  <p className="inline-block rounded-full bg-muted px-3 py-1 text-muted-foreground">
                    {quote.note ?? "Estimation de test — aucun coursier réel n'est réservé."}
                  </p>
                )}
              </div>
            )}
            {!quote && !quoteError && <p className="mt-2 text-xs text-muted-foreground">Renseignez l'adresse puis calculez la livraison.</p>}
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Enregistrement…" : "Créer une commande en attente de paiement"}
          </button>
          {!quote && <p className="text-center text-xs text-muted-foreground">Une estimation de livraison valide est requise avant le paiement.</p>}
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
            <Row k="Taxes estimées (TPS + TVQ)" v={`${taxEstimate.toFixed(2)} import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Info, RefreshCw } from "lucide-react";
import { cartPricingSummary, lineSubtotal, useCart } from "@/store/cart";
import { PLACEHOLDER_IMAGE } from "@/data/mock";
import { prepareCheckout } from "@/lib/checkout.functions";
import { getDeliveryQuote, type DeliveryQuoteResult } from "@/lib/delivery.functions";
import { CA_PROVINCES, formatAddress, validateAddress } from "@/lib/delivery";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Caisse — Sucré" },
      { name: "description", content: "Finalisez votre commande de gâteaux livrés le jour même, avec frais de livraison calculés en direct." },
      { property: "og:title", content: "Caisse — Sucré" },
      { property: "og:description", content: "Adresse, estimation de livraison et paiement sécurisé pour votre gâteau." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const navigate = useNavigate();
  const { lines } = useCart();
  const { user, loading: authLoading } = useAuth();
  const prepareCheckoutFn = useServerFn(prepareCheckout);
  const quoteFn = useServerFn(getDeliveryQuote);
  const { subtotal, serviceFee } = useMemo(() => cartPricingSummary(lines), [lines]);

  const [name, setName] = useState("");
  const [street, setStreet] = useState("");
  const [unit, setUnit] = useState("");
  const [city, setCity] = useState("Montréal");
  const [province, setProvince] = useState("QC");
  const [postal, setPostal] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});

  const [quote, setQuote] = useState<DeliveryQuoteResult | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const [submitting, setSubmitting] = useState(false);
  const idempotencyKey = useRef<string | null>(null);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [trackingToken, setTrackingToken] = useState<string | null>(null);
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [stripeConfigured, setStripeConfigured] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canPrepareServerCheckout = lines.length > 0 && lines.every((l) => l.productId && l.variantId && l.bakeryId);
  const subtotalCents = Math.round(subtotal * 100);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const quoteExpired = quote ? Date.parse(quote.expires_at) <= now : false;
  const secondsLeft = quote ? Math.max(0, Math.round((Date.parse(quote.expires_at) - now) / 1000)) : 0;

  const requestQuote = useCallback(async () => {
    if (!user || lines.length === 0) return;
    const check = validateAddress({ street, unit: unit || null, city, province, postal_code: postal, country: "CA", phone, notes: notes || null });
    if (!check.ok) {
      setAddressErrors(check.errors);
      setQuoteError("Complétez l'adresse de livraison pour obtenir une estimation.");
      return;
    }
    setAddressErrors({});
    setQuoting(true);
    setQuoteError(null);
    try {
      const res = await quoteFn({
        data: { bakery_id: lines[0].bakeryId, order_value_cents: subtotalCents, requested_at: null, address: check.value },
      });
      setQuote(res);
    } catch (e) {
      setQuote(null);
      setQuoteError(e instanceof Error ? e.message : String(e));
    } finally {
      setQuoting(false);
    }
  }, [user, lines, street, unit, city, province, postal, phone, notes, quoteFn, subtotalCents]);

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
        <Info className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 font-display text-3xl">Commande créée — paiement en attente</h1>
        <p className="mt-2 text-sm text-muted-foreground">Référence : <span className="font-mono">{orderRef.slice(0, 8).toUpperCase()}</span></p>
        {serverTotal != null && <p className="mt-2 text-sm text-muted-foreground">Total validé serveur : {(serverTotal / 100).toFixed(2)} CAD</p>}
        <p className="mt-4 text-sm font-medium">
          {stripeConfigured
            ? "Une intention de paiement a été créée, mais le règlement n’a pas été effectué. Votre commande reste en attente jusqu’à la confirmation du paiement."
            : "Le paiement en ligne n’est pas configuré. Cette commande demeure un brouillon non payé et ne sera pas préparée."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/orders/$orderId" params={{ orderId: orderRef }} className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Voir ma commande</Link>
          {trackingToken && (
            <Link to="/track/$token" params={{ token: trackingToken }} className="rounded-full border border-border px-6 py-3 text-sm font-semibold">Suivre la livraison</Link>
          )}
        </div>
      </div>
    );
  }

  const deliveryFee = quote ? quote.fee_cents / 100 : null;
  // The preview uses an indicative Quebec rate; final tax and fees are recalculated server-side.
  // Never show a definitive total before a valid delivery quote exists.
  const taxEstimate = Number(((subtotal + (deliveryFee ?? 0)) * 0.14975).toFixed(2));
  const displayedTotal = deliveryFee === null ? null : subtotal + taxEstimate + serviceFee + deliveryFee;
  const canSubmit =
    !!name.trim() && !!phone.trim() && !!street.trim() && !submitting && !authLoading && !!user &&
    canPrepareServerCheckout && !!quote && !quoteExpired;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !quote) return;
    const check = validateAddress({ street, unit: unit || null, city, province, postal_code: postal, country: "CA", phone, notes: notes || null });
    if (!check.ok) { setAddressErrors(check.errors); return; }
    setSubmitting(true);
    setError(null);
    try {
      const response = await prepareCheckoutFn({ data: {
        bakery_id: lines[0].bakeryId,
        customer_name: name.trim(),
        customer_phone: check.value.phone,
        delivery_address: formatAddress(check.value),
        delivery_notes: notes.trim() || null,
        scheduled_for: null,
        tip_cents: 0,
        delivery_quote_id: quote.quote_id,
        idempotency_key: (idempotencyKey.current ??= crypto.randomUUID()),
        items: lines.map((line) => ({
          product_id: line.productId,
          variant_id: line.variantId,
          quantity: line.qty,
          message: line.message ?? null,
          modifiers: (line.modifiers ?? [])
            .filter((m) => m.id && m.qty > 0)
            .map((m) => ({ id: m.id, qty: m.qty })),
        })),
      } });
      // Keep cart items until a verified payment succeeds; a PaymentIntent is not a payment.
      setOrderRef(response.order_id);
      setTrackingToken((response as { tracking_token?: string }).tracking_token ?? null);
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
            Les frais de livraison et le total sont calculés et validés côté serveur à partir d'une estimation signée.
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
          <Field label="Nom complet" error={undefined}>
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} className="input" />
          </Field>
          <Field label="Téléphone" error={addressErrors.phone}>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={40} placeholder="514 555 0123" className="input" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
            <Field label="Adresse (rue et numéro)" error={addressErrors.street}>
              <input value={street} onChange={(e) => setStreet(e.target.value)} required maxLength={200} className="input" />
            </Field>
            <Field label="App. (optionnel)" error={addressErrors.unit}>
              <input value={unit} onChange={(e) => setUnit(e.target.value)} maxLength={40} className="input" />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Ville" error={addressErrors.city}>
              <input value={city} onChange={(e) => setCity(e.target.value)} required maxLength={100} className="input" />
            </Field>
            <Field label="Province" error={addressErrors.province}>
              <select value={province} onChange={(e) => setProvince(e.target.value)} className="input">
                {CA_PROVINCES.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
              </select>
            </Field>
            <Field label="Code postal" error={addressErrors.postal_code}>
              <input value={postal} onChange={(e) => setPostal(e.target.value)} required maxLength={10} placeholder="H2X 1Y4" className="input" />
            </Field>
          </div>
          <Field label="Notes de livraison (optionnel)" error={addressErrors.notes}>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={500} className="input" />
          </Field>

          <div className="rounded-xl border border-border bg-background p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-medium">Estimation de livraison</p>
              <button
                type="button"
                onClick={() => void requestQuote()}
                disabled={quoting || !user}
                className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-1.5 text-xs font-semibold disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${quoting ? "animate-spin" : ""}`} />
                {quote ? "Rafraîchir l'estimation" : "Calculer la livraison"}
              </button>
            </div>
            {quoteError && <p className="mt-2 text-xs text-destructive">{quoteError}</p>}
            {quote && (
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p className="text-sm text-foreground">
                  Frais : <strong>{(quote.fee_cents / 100).toFixed(2)} {quote.currency.toUpperCase()}</strong>
                </p>
                {quote.dropoff_eta && (
                  <p>Arrivée estimée : {new Date(quote.dropoff_eta).toLocaleString("fr-CA", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "long" })}</p>
                )}
                {quote.pickup_eta && (
                  <p>Ramassage estimé : {new Date(quote.pickup_eta).toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" })}</p>
                )}
                <p className={quoteExpired ? "text-destructive" : ""}>
                  {quoteExpired
                    ? "Estimation expirée — rafraîchissez-la avant de confirmer."
                    : `Valide encore ${Math.floor(secondsLeft / 60)} min ${String(secondsLeft % 60).padStart(2, "0")} s`}
                </p>
                {quote.is_test && (
                  <p className="inline-block rounded-full bg-muted px-3 py-1 text-muted-foreground">
                    {quote.note ?? "Estimation de test — aucun coursier réel n'est réservé."}
                  </p>
                )}
              </div>
            )}
            {!quote && !quoteError && <p className="mt-2 text-xs text-muted-foreground">Renseignez l'adresse puis calculez la livraison.</p>}
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Enregistrement…" : "Créer une commande en attente de paiement"}
          </button>
          {!quote && <p className="text-center text-xs text-muted-foreground">Une estimation de livraison valide est requise avant le paiement.</p>}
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
            } />
            <Row
              k={quote ? (quote.is_test ? "Livraison (estimation test)" : "Livraison Uber Direct") : "Livraison"}
              v={deliveryFee != null ? `${deliveryFee.toFixed(2)} $` : "à calculer"}
            />
            <Row k="Frais de service" v={`${serviceFee.toFixed(2)} $`} />
            <div className="mt-3 flex justify-between border-t border-border pt-3 text-base font-semibold">
              <dt>Total estimé</dt><dd>{displayedTotal === null ? "à calculer" : `${displayedTotal.toFixed(2)} import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Info, RefreshCw } from "lucide-react";
import { cartPricingSummary, lineSubtotal, useCart } from "@/store/cart";
import { PLACEHOLDER_IMAGE } from "@/data/mock";
import { prepareCheckout } from "@/lib/checkout.functions";
import { getDeliveryQuote, type DeliveryQuoteResult } from "@/lib/delivery.functions";
import { CA_PROVINCES, formatAddress, validateAddress } from "@/lib/delivery";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Caisse — Sucré" },
      { name: "description", content: "Finalisez votre commande de gâteaux livrés le jour même, avec frais de livraison calculés en direct." },
      { property: "og:title", content: "Caisse — Sucré" },
      { property: "og:description", content: "Adresse, estimation de livraison et paiement sécurisé pour votre gâteau." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const navigate = useNavigate();
  const { lines } = useCart();
  const { user, loading: authLoading } = useAuth();
  const prepareCheckoutFn = useServerFn(prepareCheckout);
  const quoteFn = useServerFn(getDeliveryQuote);
  const { subtotal, serviceFee } = useMemo(() => cartPricingSummary(lines), [lines]);

  const [name, setName] = useState("");
  const [street, setStreet] = useState("");
  const [unit, setUnit] = useState("");
  const [city, setCity] = useState("Montréal");
  const [province, setProvince] = useState("QC");
  const [postal, setPostal] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});

  const [quote, setQuote] = useState<DeliveryQuoteResult | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const [submitting, setSubmitting] = useState(false);
  const idempotencyKey = useRef<string | null>(null);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [trackingToken, setTrackingToken] = useState<string | null>(null);
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [stripeConfigured, setStripeConfigured] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canPrepareServerCheckout = lines.length > 0 && lines.every((l) => l.productId && l.variantId && l.bakeryId);
  const subtotalCents = Math.round(subtotal * 100);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const quoteExpired = quote ? Date.parse(quote.expires_at) <= now : false;
  const secondsLeft = quote ? Math.max(0, Math.round((Date.parse(quote.expires_at) - now) / 1000)) : 0;

  const requestQuote = useCallback(async () => {
    if (!user || lines.length === 0) return;
    const check = validateAddress({ street, unit: unit || null, city, province, postal_code: postal, country: "CA", phone, notes: notes || null });
    if (!check.ok) {
      setAddressErrors(check.errors);
      setQuoteError("Complétez l'adresse de livraison pour obtenir une estimation.");
      return;
    }
    setAddressErrors({});
    setQuoting(true);
    setQuoteError(null);
    try {
      const res = await quoteFn({
        data: { bakery_id: lines[0].bakeryId, order_value_cents: subtotalCents, requested_at: null, address: check.value },
      });
      setQuote(res);
    } catch (e) {
      setQuote(null);
      setQuoteError(e instanceof Error ? e.message : String(e));
    } finally {
      setQuoting(false);
    }
  }, [user, lines, street, unit, city, province, postal, phone, notes, quoteFn, subtotalCents]);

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
        <Info className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 font-display text-3xl">Commande créée — paiement en attente</h1>
        <p className="mt-2 text-sm text-muted-foreground">Référence : <span className="font-mono">{orderRef.slice(0, 8).toUpperCase()}</span></p>
        {serverTotal != null && <p className="mt-2 text-sm text-muted-foreground">Total validé serveur : {(serverTotal / 100).toFixed(2)} CAD</p>}
        <p className="mt-4 text-sm font-medium">
          {stripeConfigured
            ? "Une intention de paiement a été créée, mais le règlement n’a pas été effectué. Votre commande reste en attente jusqu’à la confirmation du paiement."
            : "Le paiement en ligne n’est pas configuré. Cette commande demeure un brouillon non payé et ne sera pas préparée."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/orders/$orderId" params={{ orderId: orderRef }} className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Voir ma commande</Link>
          {trackingToken && (
            <Link to="/track/$token" params={{ token: trackingToken }} className="rounded-full border border-border px-6 py-3 text-sm font-semibold">Suivre la livraison</Link>
          )}
        </div>
      </div>
    );
  }

  const deliveryFee = quote ? quote.fee_cents / 100 : null;
  // The preview uses an indicative Quebec rate; final tax and fees are recalculated server-side.
  // Never show a definitive total before a valid delivery quote exists.
  const taxEstimate = Number(((subtotal + (deliveryFee ?? 0)) * 0.14975).toFixed(2));
  const displayedTotal = deliveryFee === null ? null : subtotal + taxEstimate + serviceFee + deliveryFee;
  const canSubmit =
    !!name.trim() && !!phone.trim() && !!street.trim() && !submitting && !authLoading && !!user &&
    canPrepareServerCheckout && !!quote && !quoteExpired;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !quote) return;
    const check = validateAddress({ street, unit: unit || null, city, province, postal_code: postal, country: "CA", phone, notes: notes || null });
    if (!check.ok) { setAddressErrors(check.errors); return; }
    setSubmitting(true);
    setError(null);
    try {
      const response = await prepareCheckoutFn({ data: {
        bakery_id: lines[0].bakeryId,
        customer_name: name.trim(),
        customer_phone: check.value.phone,
        delivery_address: formatAddress(check.value),
        delivery_notes: notes.trim() || null,
        scheduled_for: null,
        tip_cents: 0,
        delivery_quote_id: quote.quote_id,
        idempotency_key: (idempotencyKey.current ??= crypto.randomUUID()),
        items: lines.map((line) => ({
          product_id: line.productId,
          variant_id: line.variantId,
          quantity: line.qty,
          message: line.message ?? null,
          modifiers: (line.modifiers ?? [])
            .filter((m) => m.id && m.qty > 0)
            .map((m) => ({ id: m.id, qty: m.qty })),
        })),
      } });
      // Keep cart items until a verified payment succeeds; a PaymentIntent is not a payment.
      setOrderRef(response.order_id);
      setTrackingToken((response as { tracking_token?: string }).tracking_token ?? null);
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
            Les frais de livraison et le total sont calculés et validés côté serveur à partir d'une estimation signée.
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
          <Field label="Nom complet" error={undefined}>
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} className="input" />
          </Field>
          <Field label="Téléphone" error={addressErrors.phone}>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={40} placeholder="514 555 0123" className="input" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
            <Field label="Adresse (rue et numéro)" error={addressErrors.street}>
              <input value={street} onChange={(e) => setStreet(e.target.value)} required maxLength={200} className="input" />
            </Field>
            <Field label="App. (optionnel)" error={addressErrors.unit}>
              <input value={unit} onChange={(e) => setUnit(e.target.value)} maxLength={40} className="input" />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Ville" error={addressErrors.city}>
              <input value={city} onChange={(e) => setCity(e.target.value)} required maxLength={100} className="input" />
            </Field>
            <Field label="Province" error={addressErrors.province}>
              <select value={province} onChange={(e) => setProvince(e.target.value)} className="input">
                {CA_PROVINCES.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
              </select>
            </Field>
            <Field label="Code postal" error={addressErrors.postal_code}>
              <input value={postal} onChange={(e) => setPostal(e.target.value)} required maxLength={10} placeholder="H2X 1Y4" className="input" />
            </Field>
          </div>
          <Field label="Notes de livraison (optionnel)" error={addressErrors.notes}>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={500} className="input" />
          </Field>

          <div className="rounded-xl border border-border bg-background p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-medium">Estimation de livraison</p>
              <button
                type="button"
                onClick={() => void requestQuote()}
                disabled={quoting || !user}
                className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-1.5 text-xs font-semibold disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${quoting ? "animate-spin" : ""}`} />
                {quote ? "Rafraîchir l'estimation" : "Calculer la livraison"}
              </button>
            </div>
            {quoteError && <p className="mt-2 text-xs text-destructive">{quoteError}</p>}
            {quote && (
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p className="text-sm text-foreground">
                  Frais : <strong>{(quote.fee_cents / 100).toFixed(2)} {quote.currency.toUpperCase()}</strong>
                </p>
                {quote.dropoff_eta && (
                  <p>Arrivée estimée : {new Date(quote.dropoff_eta).toLocaleString("fr-CA", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "long" })}</p>
                )}
                {quote.pickup_eta && (
                  <p>Ramassage estimé : {new Date(quote.pickup_eta).toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" })}</p>
                )}
                <p className={quoteExpired ? "text-destructive" : ""}>
                  {quoteExpired
                    ? "Estimation expirée — rafraîchissez-la avant de confirmer."
                    : `Valide encore ${Math.floor(secondsLeft / 60)} min ${String(secondsLeft % 60).padStart(2, "0")} s`}
                </p>
                {quote.is_test && (
                  <p className="inline-block rounded-full bg-muted px-3 py-1 text-muted-foreground">
                    {quote.note ?? "Estimation de test — aucun coursier réel n'est réservé."}
                  </p>
                )}
              </div>
            )}
            {!quote && !quoteError && <p className="mt-2 text-xs text-muted-foreground">Renseignez l'adresse puis calculez la livraison.</p>}
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Enregistrement…" : "Créer une commande en attente de paiement"}
          </button>
          {!quote && <p className="text-center text-xs text-muted-foreground">Une estimation de livraison valide est requise avant le paiement.</p>}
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
            <Row k="Taxes estimées (TPS + TVQ)" v={`${taxEstimate.toFixed(2)} import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Info, RefreshCw } from "lucide-react";
import { cartPricingSummary, lineSubtotal, useCart } from "@/store/cart";
import { PLACEHOLDER_IMAGE } from "@/data/mock";
import { prepareCheckout } from "@/lib/checkout.functions";
import { getDeliveryQuote, type DeliveryQuoteResult } from "@/lib/delivery.functions";
import { CA_PROVINCES, formatAddress, validateAddress } from "@/lib/delivery";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Caisse — Sucré" },
      { name: "description", content: "Finalisez votre commande de gâteaux livrés le jour même, avec frais de livraison calculés en direct." },
      { property: "og:title", content: "Caisse — Sucré" },
      { property: "og:description", content: "Adresse, estimation de livraison et paiement sécurisé pour votre gâteau." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const navigate = useNavigate();
  const { lines } = useCart();
  const { user, loading: authLoading } = useAuth();
  const prepareCheckoutFn = useServerFn(prepareCheckout);
  const quoteFn = useServerFn(getDeliveryQuote);
  const { subtotal, serviceFee } = useMemo(() => cartPricingSummary(lines), [lines]);

  const [name, setName] = useState("");
  const [street, setStreet] = useState("");
  const [unit, setUnit] = useState("");
  const [city, setCity] = useState("Montréal");
  const [province, setProvince] = useState("QC");
  const [postal, setPostal] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});

  const [quote, setQuote] = useState<DeliveryQuoteResult | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const [submitting, setSubmitting] = useState(false);
  const idempotencyKey = useRef<string | null>(null);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [trackingToken, setTrackingToken] = useState<string | null>(null);
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [stripeConfigured, setStripeConfigured] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canPrepareServerCheckout = lines.length > 0 && lines.every((l) => l.productId && l.variantId && l.bakeryId);
  const subtotalCents = Math.round(subtotal * 100);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const quoteExpired = quote ? Date.parse(quote.expires_at) <= now : false;
  const secondsLeft = quote ? Math.max(0, Math.round((Date.parse(quote.expires_at) - now) / 1000)) : 0;

  const requestQuote = useCallback(async () => {
    if (!user || lines.length === 0) return;
    const check = validateAddress({ street, unit: unit || null, city, province, postal_code: postal, country: "CA", phone, notes: notes || null });
    if (!check.ok) {
      setAddressErrors(check.errors);
      setQuoteError("Complétez l'adresse de livraison pour obtenir une estimation.");
      return;
    }
    setAddressErrors({});
    setQuoting(true);
    setQuoteError(null);
    try {
      const res = await quoteFn({
        data: { bakery_id: lines[0].bakeryId, order_value_cents: subtotalCents, requested_at: null, address: check.value },
      });
      setQuote(res);
    } catch (e) {
      setQuote(null);
      setQuoteError(e instanceof Error ? e.message : String(e));
    } finally {
      setQuoting(false);
    }
  }, [user, lines, street, unit, city, province, postal, phone, notes, quoteFn, subtotalCents]);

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
        <Info className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 font-display text-3xl">Commande créée — paiement en attente</h1>
        <p className="mt-2 text-sm text-muted-foreground">Référence : <span className="font-mono">{orderRef.slice(0, 8).toUpperCase()}</span></p>
        {serverTotal != null && <p className="mt-2 text-sm text-muted-foreground">Total validé serveur : {(serverTotal / 100).toFixed(2)} CAD</p>}
        <p className="mt-4 text-sm font-medium">
          {stripeConfigured
            ? "Une intention de paiement a été créée, mais le règlement n’a pas été effectué. Votre commande reste en attente jusqu’à la confirmation du paiement."
            : "Le paiement en ligne n’est pas configuré. Cette commande demeure un brouillon non payé et ne sera pas préparée."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/orders/$orderId" params={{ orderId: orderRef }} className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Voir ma commande</Link>
          {trackingToken && (
            <Link to="/track/$token" params={{ token: trackingToken }} className="rounded-full border border-border px-6 py-3 text-sm font-semibold">Suivre la livraison</Link>
          )}
        </div>
      </div>
    );
  }

  const deliveryFee = quote ? quote.fee_cents / 100 : null;
  // The preview uses an indicative Quebec rate; final tax and fees are recalculated server-side.
  // Never show a definitive total before a valid delivery quote exists.
  const taxEstimate = Number(((subtotal + (deliveryFee ?? 0)) * 0.14975).toFixed(2));
  const displayedTotal = deliveryFee === null ? null : subtotal + taxEstimate + serviceFee + deliveryFee;
  const canSubmit =
    !!name.trim() && !!phone.trim() && !!street.trim() && !submitting && !authLoading && !!user &&
    canPrepareServerCheckout && !!quote && !quoteExpired;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !quote) return;
    const check = validateAddress({ street, unit: unit || null, city, province, postal_code: postal, country: "CA", phone, notes: notes || null });
    if (!check.ok) { setAddressErrors(check.errors); return; }
    setSubmitting(true);
    setError(null);
    try {
      const response = await prepareCheckoutFn({ data: {
        bakery_id: lines[0].bakeryId,
        customer_name: name.trim(),
        customer_phone: check.value.phone,
        delivery_address: formatAddress(check.value),
        delivery_notes: notes.trim() || null,
        scheduled_for: null,
        tip_cents: 0,
        delivery_quote_id: quote.quote_id,
        idempotency_key: (idempotencyKey.current ??= crypto.randomUUID()),
        items: lines.map((line) => ({
          product_id: line.productId,
          variant_id: line.variantId,
          quantity: line.qty,
          message: line.message ?? null,
          modifiers: (line.modifiers ?? [])
            .filter((m) => m.id && m.qty > 0)
            .map((m) => ({ id: m.id, qty: m.qty })),
        })),
      } });
      // Keep cart items until a verified payment succeeds; a PaymentIntent is not a payment.
      setOrderRef(response.order_id);
      setTrackingToken((response as { tracking_token?: string }).tracking_token ?? null);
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
            Les frais de livraison et le total sont calculés et validés côté serveur à partir d'une estimation signée.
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
          <Field label="Nom complet" error={undefined}>
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} className="input" />
          </Field>
          <Field label="Téléphone" error={addressErrors.phone}>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required maxLength={40} placeholder="514 555 0123" className="input" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
            <Field label="Adresse (rue et numéro)" error={addressErrors.street}>
              <input value={street} onChange={(e) => setStreet(e.target.value)} required maxLength={200} className="input" />
            </Field>
            <Field label="App. (optionnel)" error={addressErrors.unit}>
              <input value={unit} onChange={(e) => setUnit(e.target.value)} maxLength={40} className="input" />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Ville" error={addressErrors.city}>
              <input value={city} onChange={(e) => setCity(e.target.value)} required maxLength={100} className="input" />
            </Field>
            <Field label="Province" error={addressErrors.province}>
              <select value={province} onChange={(e) => setProvince(e.target.value)} className="input">
                {CA_PROVINCES.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
              </select>
            </Field>
            <Field label="Code postal" error={addressErrors.postal_code}>
              <input value={postal} onChange={(e) => setPostal(e.target.value)} required maxLength={10} placeholder="H2X 1Y4" className="input" />
            </Field>
          </div>
          <Field label="Notes de livraison (optionnel)" error={addressErrors.notes}>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={500} className="input" />
          </Field>

          <div className="rounded-xl border border-border bg-background p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-medium">Estimation de livraison</p>
              <button
                type="button"
                onClick={() => void requestQuote()}
                disabled={quoting || !user}
                className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-1.5 text-xs font-semibold disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${quoting ? "animate-spin" : ""}`} />
                {quote ? "Rafraîchir l'estimation" : "Calculer la livraison"}
              </button>
            </div>
            {quoteError && <p className="mt-2 text-xs text-destructive">{quoteError}</p>}
            {quote && (
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p className="text-sm text-foreground">
                  Frais : <strong>{(quote.fee_cents / 100).toFixed(2)} {quote.currency.toUpperCase()}</strong>
                </p>
                {quote.dropoff_eta && (
                  <p>Arrivée estimée : {new Date(quote.dropoff_eta).toLocaleString("fr-CA", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "long" })}</p>
                )}
                {quote.pickup_eta && (
                  <p>Ramassage estimé : {new Date(quote.pickup_eta).toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" })}</p>
                )}
                <p className={quoteExpired ? "text-destructive" : ""}>
                  {quoteExpired
                    ? "Estimation expirée — rafraîchissez-la avant de confirmer."
                    : `Valide encore ${Math.floor(secondsLeft / 60)} min ${String(secondsLeft % 60).padStart(2, "0")} s`}
                </p>
                {quote.is_test && (
                  <p className="inline-block rounded-full bg-muted px-3 py-1 text-muted-foreground">
                    {quote.note ?? "Estimation de test — aucun coursier réel n'est réservé."}
                  </p>
                )}
              </div>
            )}
            {!quote && !quoteError && <p className="mt-2 text-xs text-muted-foreground">Renseignez l'adresse puis calculez la livraison.</p>}
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Enregistrement…" : "Créer une commande en attente de paiement"}
          </button>
          {!quote && <p className="text-center text-xs text-muted-foreground">Une estimation de livraison valide est requise avant le paiement.</p>}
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
            } />
            <Row
              k={quote ? (quote.is_test ? "Livraison (estimation test)" : "Livraison Uber Direct") : "Livraison"}
              v={deliveryFee != null ? `${deliveryFee.toFixed(2)} $` : "à calculer"}
            />
            <Row k="Frais de service" v={`${serviceFee.toFixed(2)} $`} />
            <div className="mt-3 flex justify-between border-t border-border pt-3 text-base font-semibold">
              }</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">Estimation seulement. Les taxes et le total définitifs sont validés par le serveur avant le paiement.</p>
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
  const lower = raw.toLowerCase();
  if (lower.includes("quote_expired")) return "Votre estimation de livraison a expiré. Rafraîchissez-la puis réessayez.";
  if (lower.includes("unauthorized") || lower.includes("authorization")) {
    return "Connectez-vous puis réessayez. La caisse doit valider votre panier côté serveur.";
  }
  if (lower.includes("invalid variant") || lower.includes("product")) {
    return "Un article du panier n'est plus disponible. Retirez-le puis réessayez.";
  }
  return raw;
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-destructive">{error}</span>}
    </label>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}
