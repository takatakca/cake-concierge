import type { CatalogProduct } from "@/lib/catalogue.functions";
import { useText } from "@/components/site/StorefrontPreferences";

export type Filters = {
  q: string;
  category?: string;
  size?: string;
  maxPrice?: number;
  sameDay?: boolean;
  type?: string;
};

export const SIZE_OPTIONS = ['6"', '8"', '10"', "Autre"] as const;

export const TYPE_OPTIONS: { value: string; label: string; keywords: string[] }[] = [
  { value: "chocolat", label: "Chocolat", keywords: ["chocolat", "chocolate", "nutella", "toblerone", "skor", "brownie", "praline", "ferrero", "oreo"] },
  { value: "fruits", label: "Fruits", keywords: ["fruit", "fraise", "strawberry", "berry", "bosco", "mangue", "citron", "lemon", "limoncello", "framboise", "pomme"] },
  { value: "fromage", label: "Fromage", keywords: ["fromage", "cheesecake", "ricotta", "mascarpone"] },
  { value: "vanille", label: "Vanille & caramel", keywords: ["vanille", "vanilla", "caramel", "dulce", "tiramisu", "amaretto", "cafe", "café"] },
];

export function sizeOf(c: CatalogProduct): string[] {
  const out = new Set<string>();
  for (const v of c.variants) {
    if (v.size.includes('6"')) out.add('6"');
    else if (v.size.includes('8"')) out.add('8"');
    else if (v.size.includes('10"')) out.add('10"');
    else out.add("Autre");
  }
  return [...out];
}

export function typeOf(c: CatalogProduct): string[] {
  const hay = `${c.name} ${c.blurb} ${c.description ?? ""}`.toLowerCase();
  return TYPE_OPTIONS.filter((t) => t.keywords.some((k) => hay.includes(k))).map((t) => t.value);
}

export function minPrice(c: CatalogProduct): number {
  return c.variants.reduce((a, v) => Math.min(a, v.price), Infinity);
}

export function matches(c: CatalogProduct, f: Filters): boolean {
  const q = f.q.trim().toLowerCase();
  if (q) {
    const hay = [
      c.name,
      c.slug,
      c.blurb,
      c.description ?? "",
      c.categoryName ?? "",
      c.categories.join(" "),
    ]
      .join(" ")
      .toLowerCase();
    if (!q.split(/\s+/).every((t) => hay.includes(t))) return false;
  }
  if (f.category && !c.categories.includes(f.category)) return false;
  if (f.size && !sizeOf(c).includes(f.size)) return false;
  if (f.sameDay && !c.sameDay) return false;
  if (f.type && !typeOf(c).includes(f.type)) return false;
  if (f.maxPrice != null && minPrice(c) > f.maxPrice) return false;
  return true;
}

type PanelProps = {
  filters: Filters;
  priceMax: number;
  onChange: (patch: Partial<Filters>) => void;
  onClear: () => void;
};

export function FiltersPanel({ filters, priceMax, onChange, onClear }: PanelProps) {
  const translate = useText();
  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-xs transition ${
      active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-foreground/30"
    }`;

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{translate("Format")}</legend>
        <div className="flex flex-wrap gap-2">
          {SIZE_OPTIONS.map((s) => (
            <button key={s} type="button" onClick={() => onChange({ size: filters.size === s ? undefined : s })} className={chip(filters.size === s)}>
              {translate(s)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{translate("Type")}</legend>
        <div className="flex flex-wrap gap-2">
          {TYPE_OPTIONS.map((t) => (
            <button key={t.value} type="button" onClick={() => onChange({ type: filters.type === t.value ? undefined : t.value })} className={chip(filters.type === t.value)}>
              {translate(t.label)}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {translate("Prix max")} : {(filters.maxPrice ?? priceMax).toFixed(0)} $
        </legend>
        <input
          type="range"
          min={10}
          max={priceMax}
          step={5}
          value={filters.maxPrice ?? priceMax}
          aria-label={translate("Prix maximum")}
          onChange={(e) => {
            const v = Number(e.target.value);
            onChange({ maxPrice: v >= priceMax ? undefined : v });
          }}
          className="w-full accent-[hsl(var(--primary))]"
        />
      </fieldset>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={!!filters.sameDay}
          onChange={(e) => onChange({ sameDay: e.target.checked ? true : undefined })}
          className="h-4 w-4 rounded border-border"
        />
        {translate("Livraison le jour même")}
      </label>

      <button type="button" onClick={onClear} className="w-full rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-muted">
        {translate("Effacer les filtres")}
      </button>
    </div>
  );
}
