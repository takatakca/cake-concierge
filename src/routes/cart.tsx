import { createFileRoute, Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { useText } from "@/components/site/StorefrontPreferences";
import { useEffect } from "react";
import { cartPricingSummary, lineSubtotal, useCart } from "@/store/cart";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Mon panier — INNTIME" },
      { name: "description", content: "Vérifiez votre commande avant le paiement." },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const t = useText();
  const { lines, remove, setQty, setOpen } = useCart();
  const { subtotal } = cartPricingSummary(lines);

  useEffect(() => {
    setOpen(false);
  }, [setOpen]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-display text-4xl">{t("Mon panier")}</h1>

      {lines.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-border bg-card p-10 text-center shadow-card">
          <p className="font-display text-2xl">Votre panier est vide</p>
          <p className="mt-2 text-sm text-muted-foreground">{t("Trouvez un gâteau qui vous fait envie — livré le jour même.")}</p>
          <Link to="/cakes" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">{t("Commander en ligne")}</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <ul className="space-y-3">
            {lines.map((l) => (
              <li key={l.id} className="flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-card">
                {l.image ? <img src={l.image} alt={l.name} onError={(event) => { event.currentTarget.style.display = "none"; }} className="h-24 w-24 rounded-xl object-cover bg-muted" /> : <div className="grid h-24 w-24 place-items-center rounded-xl bg-muted p-2 text-center text-xs text-muted-foreground">{t("Photo non fournie")}</div> }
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
                    <button onClick={() => remove(l.id)} className="text-muted-foreground hover:text-destructive" aria-label={t("Retirer")}><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-border">
                      <button aria-label={t("Diminuer la quantité")} onClick={() => setQty(l.id, l.qty - 1)} className="px-2.5 py-1">−</button>
                      <span className="w-6 text-center text-sm">{l.qty}</span>
                      <button aria-label={t("Augmenter la quantité")} onClick={() => setQty(l.id, l.qty + 1)} className="px-2.5 py-1">+</button>
                    </div>
                    <p className="font-semibold">{lineSubtotal(l).toFixed(2)} $</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-2xl">{t("Récapitulatif")}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">{t("Sous-total")}</dt><dd>{subtotal.toFixed(2)} $</dd></div>
              <div className="mt-3 flex justify-between border-t border-border pt-3 text-base font-semibold"><dt>{t("Sous-total des produits")}</dt><dd>{subtotal.toFixed(2)} $</dd></div>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">{t("Taxes, frais de service et livraison sont calculés par le serveur à la caisse; aucun montant estimatif n’est ajouté ici.")}</p>
            <Link
              to="/checkout"
              className="mt-5 block w-full rounded-full bg-primary py-3 text-center text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              {t("Passer à la caisse")}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
