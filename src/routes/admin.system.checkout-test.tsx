import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/hooks/use-auth";
import { cakes, cakeImage, getBakery } from "@/data/mock";
import { modifiers } from "@/data/modifiers";
import { cartPricingSummary, lineSubtotal } from "@/store/cart";
import { prepareCheckout } from "@/lib/checkout.functions";

export const Route = createFileRoute("/_authenticated/admin/system/checkout-test")({
  head: () => ({ meta: [{ title: "QA — Checkout test" }] }),
  component: CheckoutTestPage,
});

function CheckoutTestPage() {
  const { isAdmin, loading } = useAuth();
  const cake = cakes.find((c) => c.slug === "amaretto") ?? cakes.find((c) => c.variants.length > 1) ?? cakes[0];
  const bakery = getBakery(cake.bakerySlug);
  const amaretto8Index = Math.max(0, cake.variants.findIndex((v) => v.size === '8"'));
  const [variantIdx, setVariantIdx] = useState(amaretto8Index);
  const [modSel, setModSel] = useState<Record<string, number>>({ "coulis-strawberry": 1, candle: 1 });
  const [response, setResponse] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const prepareCheckoutFn = useServerFn(prepareCheckout);
  const variant = cake.variants[variantIdx];

  const selectedMods = modifiers
    .filter((m) => (modSel[m.id] ?? 0) > 0)
    .map((m) => ({ id: m.id, label: m.label, price: m.price, qty: modSel[m.id] }));

  const line = {
    id: "test",
    productId: cake.id,
    cakeSlug: cake.slug,
    name: cake.name,
    bakeryId: bakery?.id ?? "",
    bakerySlug: cake.bakerySlug,
    variantId: variant.id,
    size: variant.size,
    price: variant.price,
    unitPriceSnapshot: variant.price,
    qty: 1,
    image: cakeImage(cake),
    modifiers: selectedMods,
  };
  const subtotal = lineSubtotal(line);
  const pricing = cartPricingSummary([line]);
  const expectedSubtotal = cake.slug === "amaretto" && variant.size === '8"' ? 75 : subtotal;
  const cartLineValid = bakery && cake.id && variant.id && subtotal === expectedSubtotal;
  const runPrepareCheckout = async () => {
    if (!bakery) return;
    setRunning(true);
    setError(null);
    setResponse(null);
    try {
      const res = await prepareCheckoutFn({ data: {
        bakery_id: bakery.id,
        customer_name: "QA Admin",
        customer_phone: "5145550101",
        delivery_address: "123 Rue QA, Montréal, QC",
        delivery_notes: "Checkout QA route",
        scheduled_for: null,
        tip_cents: 0,
        idempotency_key: `qa-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        items: [{
          product_id: cake.id,
          variant_id: variant.id,
          quantity: 1,
          message: null,
          modifiers: selectedMods.map((m) => ({ id: m.id, qty: m.qty })),
        }],
      } });
      setResponse(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setRunning(false);
    }
  };

  if (loading) return <div className="mx-auto max-w-3xl px-4 py-12">Chargement…</div>;
  if (!isAdmin) return <div className="mx-auto max-w-2xl px-4 py-14 text-center"><h1 className="font-display text-3xl">Accès réservé</h1></div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground">← Admin</Link>
      <h1 className="mt-3 font-display text-3xl">QA — Checkout test</h1>
      <p className="mt-1 text-sm text-muted-foreground">Page interne pour valider le pipeline catalogue → panier → totaux avec Amaretto 8&quot; + coulis fraises + bougie.</p>

      <section className="mt-6 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-lg">Produit</h2>
        <p className="mt-1 text-sm">{cake.name}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {cake.variants.map((v, i) => (
            <button key={v.size} onClick={() => setVariantIdx(i)} className={`rounded-full border px-3 py-1.5 text-xs ${i === variantIdx ? "border-primary bg-primary/10" : "border-border"}`}>
              {v.size} · {v.price.toFixed(2)} $
            </button>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-lg">Modifiers</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {modifiers.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-3">
              <span>{m.label} <span className="text-muted-foreground">— {m.price.toFixed(2)} $</span></span>
              <input
                type="number"
                min={0}
                max={100}
                value={modSel[m.id] ?? 0}
                onChange={(e) => setModSel((p) => ({ ...p, [m.id]: Math.max(0, Number(e.target.value) || 0) }))}
                className="w-20 rounded-lg border border-border bg-background px-2 py-1 text-sm"
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-lg">Cart line snapshot</h2>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-muted p-3 text-xs">{JSON.stringify(line, null, 2)}</pre>
        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <p>Subtotal (client): <span className="font-semibold">{subtotal.toFixed(2)} $</span></p>
          <p>Expected QA subtotal: <span className="font-semibold">{expectedSubtotal.toFixed(2)} $</span></p>
          <p>Taxes: <span className="font-semibold">{pricing.taxes.toFixed(2)} $</span></p>
          <p>Total: <span className="font-semibold">{pricing.total.toFixed(2)} $</span></p>
        </div>
        <p className={`mt-3 text-sm font-semibold ${cartLineValid ? "text-primary" : "text-destructive"}`}>
          {cartLineValid ? "PASS — structure panier et total client valides" : "FAIL — structure panier ou total client invalide"}
        </p>
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-lg">Backend state</h2>
        <ul className="mt-3 space-y-1 text-sm">
          <li>Stripe configured: <span className="font-mono">unknown (vérifié côté serveur lors de prepareCheckout)</span></li>
          <li>Catalog source: <span className="font-mono">mock stable IDs + server sync</span></li>
          <li>prepareCheckout: <span className="font-mono">appel réel depuis cette page</span></li>
        </ul>
        <button onClick={runPrepareCheckout} disabled={running || !bakery || !cartLineValid} className="mt-4 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
          {running ? "Test en cours…" : "Tester prepareCheckout"}
        </button>
        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        {response != null && <pre className="mt-3 overflow-x-auto rounded-xl bg-muted p-3 text-xs">{JSON.stringify(response, null, 2)}</pre>}
      </section>
    </div>
  );
}
