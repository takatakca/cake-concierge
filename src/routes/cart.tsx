import { createFileRoute, Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { cartTotal, useCart } from "@/store/cart";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your cart — Crumb" },
      { name: "description", content: "Review your cake order before checkout." },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { lines, remove, setQty } = useCart();
  const subtotal = cartTotal(lines);
  const deliveryEstimate = lines.length ? 8.5 : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-4xl">Your cart</h1>

      {lines.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-border bg-card p-10 text-center shadow-card">
          <p className="font-display text-2xl">Your cart is empty</p>
          <p className="mt-2 text-sm text-muted-foreground">Find a cake you love and we'll get it to you same day.</p>
          <Link to="/cakes" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Browse cakes</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <ul className="space-y-3">
            {lines.map((l) => (
              <li key={l.id} className="flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-card">
                <img src={l.image} alt={l.name} className="h-24 w-24 rounded-xl object-cover" />
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{l.name}</p>
                      <p className="text-xs text-muted-foreground">{l.size}</p>
                      {l.message && <p className="mt-1 text-xs italic text-muted-foreground">"{l.message}"</p>}
                    </div>
                    <button onClick={() => remove(l.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-border">
                      <button onClick={() => setQty(l.id, l.qty - 1)} className="px-2.5 py-1">−</button>
                      <span className="w-6 text-center text-sm">{l.qty}</span>
                      <button onClick={() => setQty(l.id, l.qty + 1)} className="px-2.5 py-1">+</button>
                    </div>
                    <p className="font-semibold">${(l.price * l.qty).toFixed(2)}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-2xl">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>${subtotal.toFixed(2)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Delivery (Uber Direct est.)</dt><dd>${deliveryEstimate.toFixed(2)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Service fee</dt><dd>$1.50</dd></div>
              <div className="mt-3 flex justify-between border-t border-border pt-3 text-base font-semibold"><dt>Total</dt><dd>${(subtotal + deliveryEstimate + 1.5).toFixed(2)}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">Delivery cost is finalised at checkout once we have a live Uber Direct quote for your address.</p>
            <button
              onClick={() => alert("Checkout coming in Phase 4 (Stripe + Uber Direct quote integration).")}
              className="mt-5 w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Continue to checkout
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
