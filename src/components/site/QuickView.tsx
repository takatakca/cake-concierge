import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus, X, Clock } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { getPublicProductBySlug } from "@/lib/catalogue.functions";
import { primaryImageFor, useProductImages } from "@/lib/product-images";
import { useCart, type CartModifier } from "@/store/cart";
import { useQuickView } from "@/store/quickview";

export function QuickView() {
  const slug = useQuickView((state) => state.slug);
  const close = useQuickView((state) => state.close);
  const open = Boolean(slug);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <>
      <div className={`fixed inset-0 z-50 bg-cocoa/40 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} onClick={close} />
      <aside className={`fixed inset-x-0 bottom-0 z-50 flex max-h-[92vh] flex-col rounded-t-3xl border border-border bg-background shadow-glow transition-transform duration-300 sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-full sm:max-w-md sm:rounded-none sm:rounded-l-3xl ${open ? "translate-y-0 sm:translate-x-0" : "translate-y-full sm:translate-y-0 sm:translate-x-full"}`}
        aria-hidden={!open} aria-label="Aperçu rapide du produit">
        {slug ? <QuickViewBody key={slug} slug={slug} onClose={close} /> : null}
      </aside>
    </>
  );
}

function QuickViewBody({ slug, onClose }: { slug: string; onClose: () => void }) {
  const { data: cake, isLoading, isError } = useQuery({
    queryKey: ["public-catalog-product", slug],
    queryFn: () => getPublicProductBySlug({ data: { slug } }),
  });
  const add = useCart((state) => state.add);
  const { data: imagesMap } = useProductImages();
  const [variantId, setVariantId] = useState("");
  const [qty, setQty] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, boolean>>({});

  const variant = useMemo(() => cake?.variants.find((item) => item.id === variantId) ?? cake?.variants[0], [cake, variantId]);
  const selected: CartModifier[] = useMemo(() => cake?.optionGroups.flatMap((group) =>
    group.options.filter((option) => selectedOptions[option.id])
      .map((option) => ({ id: option.id, label: option.name, price: option.price, qty: 1 })),
  ) ?? [], [cake, selectedOptions]);

  if (isLoading) return <div className="p-8 text-sm text-muted-foreground">Chargement du catalogue...</div>;
  if (isError || !cake || !variant) return (
    <div className="p-8">
      <button onClick={onClose} className="mb-5 rounded-full p-2 hover:bg-muted" aria-label="Fermer"><X className="h-4 w-4" /></button>
      <p className="text-sm text-muted-foreground">Ce produit n'est plus disponible dans le catalogue actif.</p>
    </div>
  );

  const image = primaryImageFor(imagesMap, cake.slug) ?? cake.image ?? "";
  const unit = variant.price + selected.reduce((sum, option) => sum + option.price, 0);
  const total = unit * qty;
  const missingRequired = cake.optionGroups.some((group) => {
    const count = group.options.filter((option) => selectedOptions[option.id]).length;
    return count < (group.required ? Math.max(1, group.minSelections) : group.minSelections) || count > group.maxSelections;
  });
  const toggleOption = (groupId: string, optionId: string, maxSelections: number) => {
    const group = cake.optionGroups.find((item) => item.id === groupId);
    if (!group) return;
    setSelectedOptions((current) => {
      if (current[optionId]) return { ...current, [optionId]: false };
      const count = group.options.filter((option) => current[option.id]).length;
      if (count >= maxSelections) return current;
      return { ...current, [optionId]: true };
    });
  };

  return (
    <>
      <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Aperçu rapide</p>
          <h2 className="truncate font-display text-xl">{cake.name}</h2>
        </div>
        <button onClick={onClose} className="rounded-full p-2 hover:bg-muted" aria-label="Fermer l'aperçu"><X className="h-4 w-4" /></button>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        <div className="flex gap-4">
          {image ? <img src={image} alt={cake.name} className="h-28 w-28 shrink-0 rounded-2xl bg-muted object-cover" />
            : <div className="grid h-28 w-28 shrink-0 place-items-center rounded-2xl bg-muted p-2 text-center text-[10px] text-muted-foreground">Photo non fournie</div>}
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{cake.bakery.name}</p>
            <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{cake.blurb}</p>
            <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" /> {cake.prepMins < 60 ? `${cake.prepMins} min` : `${Math.round(cake.prepMins / 60)} h`} de préparation
            </p>
          </div>
        </div>

        {cake.variants.length > 1 && (
          <fieldset className="mt-5">
            <legend className="text-sm font-semibold">Format</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {cake.variants.map((item) => (
                <button key={item.id} type="button" onClick={() => setVariantId(item.id)} aria-pressed={item.id === variant.id}
                  className={`rounded-xl border p-2.5 text-left transition ${item.id === variant.id ? "border-primary bg-primary/5" : "border-border bg-card hover:border-foreground/30"}`}>
                  <span className="block text-sm font-semibold">{item.size}</span>
                  <span className="block text-xs text-muted-foreground">{item.price.toFixed(2)} $</span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {cake.optionGroups.map((group) => (
          <fieldset key={group.id} className="mt-5">
            <legend className="text-sm font-semibold">{group.name}{group.required ? " (requis)" : ""}</legend>
            <p className="mt-1 text-xs text-muted-foreground">Jusqu'à {group.maxSelections} choix</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {group.options.map((option) => {
                const selectedOption = Boolean(selectedOptions[option.id]);
                return (
                  <button key={option.id} type="button" aria-pressed={selectedOption}
                    onClick={() => toggleOption(group.id, option.id, group.maxSelections)}
                    className={`rounded-xl border p-2.5 text-left text-xs transition ${selectedOption ? "border-primary bg-primary/5" : "border-border bg-card hover:border-foreground/30"}`}>
                    <span className="block font-medium">{option.name}</span>
                    <span className="text-muted-foreground">{option.price >= 0 ? "+" : ""}{option.price.toFixed(2)} $</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div className="mt-5 flex items-center justify-between">
          <span className="text-sm font-semibold">Quantité</span>
          <Stepper value={qty} min={1} label="quantité" onChange={setQty} />
        </div>
        <Link to="/cakes/$slug" params={{ slug: cake.slug }} onClick={onClose}
          className="mt-5 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">
          Voir tous les détails
        </Link>
      </div>

      <footer className="border-t border-border px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button disabled={missingRequired} onClick={() => {
          add({
            productId: cake.id, cakeSlug: cake.slug, name: cake.name,
            bakeryId: cake.bakeryId, bakerySlug: cake.bakerySlug,
            variantId: variant.id, size: variant.size, price: variant.price,
            unitPriceSnapshot: variant.price, qty, image, modifiers: selected,
          });
          toast.success(`${cake.name} ajouté au panier`);
          onClose();
        }} className="w-full rounded-full bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50">
          Ajouter au panier — {total.toFixed(2)} $
        </button>
        <p className="mt-2 text-center text-xs text-muted-foreground">Taxes et livraison calculées à la caisse.</p>
      </footer>
    </>
  );
}

function Stepper({ value, min, label, onChange }: {
  value: number; min: number; label: string; onChange: (value: number) => void;
}) {
  return (
    <div className="inline-flex shrink-0 items-center rounded-full border border-border bg-background">
      <button type="button" aria-label={`Diminuer ${label}`} disabled={value <= min}
        onClick={() => onChange(value - 1)} className="grid h-9 w-9 place-items-center rounded-full disabled:opacity-40">
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-8 text-center text-sm tabular-nums">{value}</span>
      <button type="button" aria-label={`Augmenter ${label}`}
        onClick={() => onChange(value + 1)} className="grid h-9 w-9 place-items-center rounded-full">
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
