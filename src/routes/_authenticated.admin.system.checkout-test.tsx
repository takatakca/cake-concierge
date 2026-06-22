import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { cakes, cakeImage } from "@/data/mock";
import { modifiers } from "@/data/modifiers";
import { lineSubtotal } from "@/store/cart";

export const Route = createFileRoute("/_authenticated/admin/system/checkout-test")({
  head: () => ({ meta: [{ title: "QA — Checkout test" }] }),
  component: CheckoutTestPage,
});

function CheckoutTestPage() {
  const { isAdmin, loading } = useAuth();
  const cake = cakes.find((c) => c.variants.length > 1) ?? cakes[0];
  const [variantIdx, setVariantIdx] = useState(0);
  const [modSel, setModSel] = useState<Record<string, number>>({});
  const variant = cake.variants[variantIdx];

  const selectedMods = modifiers
    .filter((m) => (modSel[m.id] ?? 0) > 0)
    .map((m) => ({ id: m.id, label: m.label, price: m.price, qty: modSel[m.id] }));

  const line = {
    id: "test",
    productId: cake.id,
    cakeSlug: cake.slug,
    name: cake.name,
    bakeryId: "",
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

  if (loading) return <div className="mx-auto max-w-3xl px-4 py-12">Chargement…</div>;
  if (!isAdmin) return <div className="mx-auto max-w-2xl px-4 py-14 text-center"><h1 className="font-display text-3xl">Accès réservé</h1></div>;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground">← Admin</Link>
      <h1 className="mt-3 font-display text-3xl">QA — Checkout test</h1>
      <p className="mt-1 text-sm text-muted-foreground">Page interne pour valider le pipeline catalogue → panier → totaux.</p>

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
        <p className="mt-3 text-sm">Subtotal (client): <span className="font-semibold">{subtotal.toFixed(2)} $</span></p>
      </section>

      <section className="mt-6 rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-lg">Backend state</h2>
        <ul className="mt-3 space-y-1 text-sm">
          <li>Stripe configured: <span className="font-mono">unknown (vérifié côté serveur lors de prepareCheckout)</span></li>
          <li>Catalog source: <span className="font-mono">in-memory mock (non persisté en base)</span></li>
          <li>prepareCheckout: <span className="font-mono">défini, exige des UUIDs produits/boutique en base</span></li>
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          Le checkout public utilise actuellement un flux mode test (enregistrement local) tant que le catalogue n'est pas synchronisé en base et que Stripe n'est pas configuré.
        </p>
      </section>
    </div>
  );
}
