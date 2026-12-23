import { Link } from "@tanstack/react-router";
import { Clock, Eye } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalogue.functions";
import { primaryImageFor, useProductImages } from "@/lib/product-images";
import { FavoriteButton } from "@/components/site/FavoriteButton";
import { useQuickView } from "@/store/quickview";

export function CakeCard({ cake, categorySlug }: { cake: CatalogProduct; categorySlug?: string }) {
  const bakery = cake.bakery;
  const orderedVariants = [...cake.variants].sort((a, b) => a.price - b.price);
  const lowest = orderedVariants[0];
  const hasMultiple = orderedVariants.length > 1 && !categorySlug;
  const { data: imagesMap } = useProductImages();
  const openQuickView = useQuickView((s) => s.open);
  const src = primaryImageFor(imagesMap, cake.slug) ?? cake.image;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-soft focus-within:-translate-y-1">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Link to="/cakes/$slug" params={{ slug: cake.slug }} tabIndex={-1} aria-hidden="true">
          {src ? (
            <img src={src} alt={cake.name} loading="lazy"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
          ) : (
            <div className="grid h-full w-full place-items-center p-6 text-center text-xs text-muted-foreground">
              Photo non fournie par le commerce
            </div>
          )}
        </Link>
        <FavoriteButton slug={cake.slug} name={cake.name} className="absolute right-2 top-2 shadow-card" />
        {cake.sameDay && (
          <span className="absolute left-2 top-2 rounded-full bg-primary/95 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground shadow-card">
            Livrable aujourd'hui
          </span>
        )}
        <button type="button" onClick={() => openQuickView(cake.slug)}
          className="absolute inset-x-3 bottom-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-background/95 px-3 py-2 text-xs font-semibold shadow-card backdrop-blur transition duration-300 sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100 motion-reduce:transition-none">
          <Eye className="h-3.5 w-3.5" /> Aperçu rapide
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-lg leading-tight">
          <Link to="/cakes/$slug" params={{ slug: cake.slug }}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:underline">
            {cake.name}
          </Link>
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{bakery.name}</p>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{cake.blurb}</p>

        <div className="mt-3 flex items-end justify-between gap-2">
          <p className="text-sm font-semibold">
            {hasMultiple ? `dès ${lowest.price.toFixed(2)} $` : `${lowest.price.toFixed(2)} $`}
            {lowest.size && !hasMultiple && <span className="ml-1 text-xs font-normal text-muted-foreground">· {lowest.size}</span>}
          </p>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock className="h-3 w-3" /> {cake.prepMins < 60 ? `${cake.prepMins} min` : `${Math.round(cake.prepMins / 60)} h`}
          </span>
        </div>

        <button type="button" onClick={() => openQuickView(cake.slug)}
          className="relative z-10 mt-4 min-h-11 w-full rounded-full bg-secondary/60 px-3 py-2 text-xs font-semibold transition hover:bg-primary hover:text-primary-foreground active:scale-[0.99]">
          Choisir les options
        </button>
      </div>
    </article>
  );
}
