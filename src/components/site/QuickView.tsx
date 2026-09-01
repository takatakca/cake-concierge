import { Link } from "@tanstack/react-router";
import { Minus, Plus, X, Clock } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { cakeImage, getBakery, getCake, PLACEHOLDER_IMAGE } from "@/data/mock";
import { modifiersByGroup } from "@/data/modifiers";
import { primaryImageFor, useProductImages } from "@/lib/product-images";
import { useCart, type CartModifier } from "@/store/cart";
import { useQuickView } from "@/store/quickview";

export function QuickView() {
  const slug = useQuickView((s) => s.slug);
  const close = useQuickView((s) => s.close);
  const open = Boolean(slug);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-cocoa/40 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={close}
      />
      <aside
        className={`fixed inset-x-0 bottom-0 z-50 flex max-h-[92vh] flex-col rounded-t-3xl border border-border bg-background shadow-glow transition-transform duration-300 sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-full sm:max-w-md sm:rounded-none sm:rounded-l-3xl ${
          open ? "translate-y-0 sm:translate-x-0" : "translate-y-full sm:translate-y-0 sm:translate-x-full"
        }`}
        aria-hidden={!open}
        aria-label="Aperçu rapide du produit"
      >
        {slug ? <QuickViewBody key={slug} slug={slug} onClose={close} /> : null}
      </aside>
    </>
  );
}

function QuickViewBody({ slug, onClose }: { slug: string; onClose: () => void }) {
  const cake = getCake(slug);
  const add = useCart((s) => s.add);
  const { data: imagesMap } = useProductImages();
  const [variantId, setVariantId] = useState(cake?.variants[0]?.id ?? "");
  const [qty, setQty] = useState(1);
  const [mods, setMods] = useState<Record<string, number>>({});

  const variant = useMemo(
    () => cake?.variants.find((v) => v.id === variantId) ?? cake?.variants[0],
    [cake, variantId],
  );

  if (!cake || !variant) return null;

  const bakery = getBakery(cake.bakerySlug);
  const image = primaryImageFor(imagesMap, cake.slug) ?? cakeImage(cake);
  const allMods = [...modifiersByGroup.coulis, ...modifiersByGroup.accessoires];
  const selected: CartModifier[] = allMods
    .filter((m) => (mods[m.id] ?? 0) > 0)
    .map((m) => ({ id: m.id, label: m.label, price: m.price, qty: mods[m.id] }));
  const unit = variant.price + selected.reduce((s, m) => s + m.price * m.qty, 0);
  const total = unit * qty;

  const bump = (id: string, next: number) => setMods((p) => ({ ...p, [id]: Math.max(0, Math.min(500, next)) }));

  return (
    <>
      <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Aperçu rapide</p>
          <h2 className="truncate font-display text-xl">{cake.name}</h2>
        </div>
        <button onClick={onClose} className="rounded-full p-2 hover:bg-muted" aria-label="Fermer l'aperçu">
          <X className="h-4 w-4" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        <div className="flex gap-4">
          <img
            src={image}
            alt={cake.name}
            onError={(e) => { (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMAGE; }}
            className="h-28 w-28 shrink-0 rounded-2xl bg-muted object-cover"
          />
          <div className="min-w-0">
            {bakery && <p className="text-sm text-muted-foreground">{bakery.name}</p>}
            <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{cake.blurb}</p>
            <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {cake.prepMins < 60 ? `${cake.prepMins} min` : `${Math.round(cake.prepMins / 60)} h`} de préparation
            </p>
          </div>
        </div>

        {cake.variants.length > 1 && (
          <fieldset className="mt-5">
            <legend className="text-sm font-semibold">Format</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {cake.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantId(v.id)}
                  aria-pressed={v.id === variant.id}
                  className={`rounded-xl border p-2.5 text-left transition ${v.id === variant.id ? "border-primary bg-primary/5" : "border-border bg-card hover:border-foreground/30"}`}
                >
                  <span className="block text-sm font-semibold">{v.size}</span>
                  <span className="block text-xs text-muted-foreground">{v.price.toFixed(2)} $</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">Coulis</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {modifiersByGroup.coulis.map((m) => {
              const on = (mods[m.id] ?? 0) > 0;
              return (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => bump(m.id, on ? 0 : 1)}
                  className={`rounded-xl border p-2.5 text-left text-xs transition ${on ? "border-primary bg-primary/5" : "border-border bg-card hover:border-foreground/30"}`}
                >
                  <span className="block font-medium">{m.label.replace("Coulis aux ", "").replace("Coulis au ", "")}</span>
                  <span className="text-muted-foreground">+ {m.price.toFixed(2)} $</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">Accessoires</legend>
          <div className="mt-2 space-y-2">
            {modifiersByGroup.accessoires.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm">{m.label}</p>
                  <p className="text-xs text-muted-foreground">{m.price.toFixed(2)} $</p>
                </div>
                <Stepper
                  value={mods[m.id] ?? 0}
                  min={0}
                  label={m.label}
                  onChange={(n) => bump(m.id, n)}
                />
              </div>
            ))}
          </div>
        </fieldset>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-sm font-semibold">Quantité</span>
          <Stepper value={qty} min={1} label="quantité" onChange={setQty} />
        </div>

        <Link
          to="/cakes/$slug"
          params={{ slug: cake.slug }}
          onClick={onClose}
          className="mt-5 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Voir tous les détails
        </Link>
      </div>

      <footer className="border-t border-border px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button
          onClick={() => {
            add({
              productId: cake.id,
              cakeSlug: cake.slug,
              name: cake.name,
              bakeryId: bakery?.id ?? "",
              bakerySlug: cake.bakerySlug,
              variantId: variant.id,
              size: variant.size,
              price: variant.price,
              unitPriceSnapshot: variant.price,
              qty,
              image,
              modifiers: selected,
            });
            toast.success(`${cake.name} ajouté au panier`);
            onClose();
          }}
          className="w-full rounded-full bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 active:scale-[0.99]"
        >
          Ajouter au panier — {total.toFixed(2)} $
        </button>
        <p className="mt-2 text-center text-xs text-muted-foreground">Livraison calculée à la caisse.</p>
      </footer>
    </>
  );
}

function Stepper({
  value,
  min,
  label,
  onChange,
}: {
  value: number;
  min: number;
  label: string;
  onChange: (n: number) => void;
}) {
  return (
    <div className="inline-flex shrink-0 items-center rounded-full border border-border bg-background">
      <button
        type="button"
        aria-label={`Diminuer ${label}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className="grid h-9 w-9 place-items-center rounded-full disabled:opacity-40"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-8 text-center text-sm tabular-nums">{value}</span>
      <button
        type="button"
        aria-label={`Augmenter ${label}`}
        onClick={() => onChange(value + 1)}
        className="grid h-9 w-9 place-items-center rounded-full"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
