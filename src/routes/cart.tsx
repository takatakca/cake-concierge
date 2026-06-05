import { createFileRoute, Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { cartTotal, lineSubtotal, useCart } from "@/store/cart";
import { PLACEHOLDER_IMAGE } from "@/data/mock";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Mon panier — Sucré" },
      { name: "description", content: "Vérifiez votre commande avant le paiement." },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { lines, remove, setQty } = useCart();
  const subtotal = cartTotal(lines);
  const taxes = subtotal * 0.14975; // QST+GST
  const deliveryEstimate = lines.length ? 8.5 : 0;
  const serviceFee = lines.length ? 1.5 : 0;
  const total = subtotal + taxes + deliveryEstimate + serviceFee;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-4xl">Mon panier</h1>

      {lines.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-border bg-card p-10 text-center shadow-card">
          <p className="font-display text-2xl">Votre panier est vide</p>
          <p className="mt-2 text-sm text-muted-foreground">Trouvez un gâteau qui vous fait envie — livré le jour même.</p>
          <Link to="/cakes" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Commander en ligne</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <ul className="space-y-3">
            {lines.map((l) => (
              <li key={l.id} className="flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-card">
                <img
                  src={l.image || PLACEHOLDER_IMAGE}
                  alt={l.name}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMAGE; }}
                  className="h-24 w-24 rounded-xl object-cover bg-muted"
                />
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{l.name}</p>
                      <p className="text-xs text-muted-foreground">{l.size}</p>
                      {l.message && <p className="mt-1 text-xs italic text-muted-foreground">« {l.message} »</p>}
                      {l.modifiers && l.modifiers.length > 0 && (
                        <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
                          {l.modifiers.map((m) => (
                            <li key={m.id} className="flex justify-between gap-2">
                              <span>+ {m.label}{m.qty > 1 ? ` × ${m.qty}` : ""}</span>
                              <span>{(m.price * m.qty).toFixed(2)} $</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <button onClick={() => remove(l.id)} className="text-muted-foreground hover:text-destructive" aria-label="Retirer"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-border">
                      <button onClick={() => setQty(l.id, l.qty - 1)} className="px-2.5 py-1">−</button>
                      <span className="w-6 text-center text-sm">{l.qty}</span>
                      <button onClick={() => setQty(l.id, l.qty + 1)} className="px-2.5 py-1">+</button>
                    </div>
                    <p className="font-semibold">{lineSubtotal(l).toFixed(2)} $</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-2xl">Récapitulatif</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Sous-total</dt><dd>{subtotal.toFixed(2)} $</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Taxes (TPS + TVQ)</dt><dd>{taxes.toFixed(2)} $</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Livraison Uber Direct (est.)</dt><dd>{deliveryEstimate.toFixed(2)} $</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Frais de service</dt><dd>{serviceFee.toFixed(2)} $</dd></div>
              <div className="mt-3 flex justify-between border-t border-border pt-3 text-base font-semibold"><dt>Total</dt><dd>{total.toFixed(2)} $</dd></div>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">Le coût exact de la livraison est confirmé à la caisse via un devis Uber Direct en direct.</p>
            <button
              onClick={() => alert("Le paiement Stripe + devis Uber Direct seront branchés à la phase 4.")}
              className="mt-5 w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Passer à la caisse
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
