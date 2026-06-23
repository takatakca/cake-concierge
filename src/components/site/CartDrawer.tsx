import { Link, useLocation } from "@tanstack/react-router";
import { X, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { cartTotal, lineSubtotal, useCart } from "@/store/cart";
import { PLACEHOLDER_IMAGE } from "@/data/mock";

export function CartDrawer() {
  const { open, setOpen, lines, remove, setQty } = useCart();
  const pathname = useLocation({ select: (location) => location.pathname });
  const isCartFlowPage = pathname === "/cart" || pathname === "/checkout";
  const drawerOpen = open && !isCartFlowPage;
  const total = cartTotal(lines);

  useEffect(() => {
    if (isCartFlowPage && open) setOpen(false);
  }, [isCartFlowPage, open, setOpen]);

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-cocoa/40 backdrop-blur-sm transition ${drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setOpen(false)}
      />
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-border bg-background shadow-glow transition-transform ${drawerOpen ? "translate-x-0" : "translate-x-full"}`}
        aria-hidden={!drawerOpen}
      >
        <header className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-display text-xl">Mon panier</h2>
          <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-muted" aria-label="Fermer le panier">
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-display text-2xl">Rien ici pour l'instant</p>
              <p className="mt-2 text-sm text-muted-foreground">Choisissez un gâteau et nous le livrerons le jour même.</p>
              <Link to="/cakes" onClick={() => setOpen(false)} className="mt-6 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">
                Commander en ligne
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {lines.map((l) => (
                <li key={l.id} className="flex gap-3 rounded-xl border border-border bg-card p-3">
                  <img
                    src={l.image || PLACEHOLDER_IMAGE}
                    alt={l.name}
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMAGE; }}
                    className="h-20 w-20 rounded-lg object-cover bg-muted"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between gap-2">
                      <p className="font-medium leading-tight">{l.name}</p>
                      <button onClick={() => remove(l.id)} className="text-muted-foreground hover:text-destructive" aria-label="Retirer">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">{l.size}</p>
                    {l.message && <p className="mt-1 text-xs italic text-muted-foreground">« {l.message} »</p>}
                    {l.modifiers && l.modifiers.length > 0 && (
                      <ul className="mt-1 space-y-0.5 text-xs text-muted-foreground">
                        {l.modifiers.map((m) => (
                          <li key={m.id} className="flex justify-between gap-2">
                            <span>+ {m.label}{m.qty > 1 ? ` × ${m.qty}` : ""}</span>
                            <span>{(m.price * m.qty).toFixed(2)} $</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-border">
                        <button onClick={() => setQty(l.id, l.qty - 1)} className="px-2 py-1 text-sm">−</button>
                        <span className="w-6 text-center text-sm">{l.qty}</span>
                        <button onClick={() => setQty(l.id, l.qty + 1)} className="px-2 py-1 text-sm">+</button>
                      </div>
                      <p className="font-medium">{lineSubtotal(l).toFixed(2)} $</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <footer className="border-t border-border px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Sous-total</span>
              <span className="font-display text-xl">{total.toFixed(2)} $</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Frais de livraison calculés à la caisse via Uber Direct.</p>
            <Link
              to="/cart"
              onClick={() => setOpen(false)}
              className="mt-4 block w-full rounded-full bg-primary px-5 py-3 text-center text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Voir le panier
            </Link>
          </footer>
        )}
      </aside>
    </>
  );
}
