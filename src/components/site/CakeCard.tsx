import { Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import type { Cake } from "@/data/mock";
import { cakeImage, cakePriceFor, getBakery, PLACEHOLDER_IMAGE } from "@/data/mock";
import { primaryImageFor, useProductImages } from "@/lib/product-images";
import { FavoriteButton } from "@/components/site/FavoriteButton";

export function CakeCard({ cake, categorySlug }: { cake: Cake; categorySlug?: string }) {
  const bakery = getBakery(cake.bakerySlug);
  const { price, size } = cakePriceFor(cake, categorySlug);
  const hasMultiple = cake.variants.length > 1 && !categorySlug;
  const { data: imagesMap } = useProductImages();
  const src = primaryImageFor(imagesMap, cake.slug) ?? cakeImage(cake);
  return (
    <Link
      to="/cakes/$slug"
      params={{ slug: cake.slug }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition hover:-translate-y-0.5 hover:shadow-soft"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={src}
          alt={cake.name}
          loading="lazy"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMAGE; }}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <FavoriteButton slug={cake.slug} name={cake.name} className="absolute right-2 top-2 shadow-card" />
        {cake.sameDay && (
          <span className="absolute left-2 top-2 rounded-full bg-primary/95 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground shadow-card">
            Aujourd'hui
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-lg leading-tight">{cake.name}</h3>
        {bakery && <p className="mt-0.5 text-xs text-muted-foreground">{bakery.name}</p>}
        <p className="mt-2 text-sm font-semibold">
          {hasMultiple ? `dès ${price.toFixed(2)} $` : `${price.toFixed(2)} $`}
          {size && !hasMultiple && <span className="ml-1 text-xs font-normal text-muted-foreground">· {size}</span>}
        </p>
        <div className="mt-2 flex items-center gap-2 text-[11px]">
          {cake.sameDay && (
            <span className="rounded-full bg-accent px-2 py-0.5 font-medium text-accent-foreground">Jour même</span>
          )}
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3 w-3" /> {cake.prepMins < 60 ? `${cake.prepMins} min` : `${Math.round(cake.prepMins / 60)} h`}
          </span>
        </div>
        <button className="mt-4 w-full rounded-full border border-border bg-secondary/50 px-3 py-2 text-xs font-semibold transition group-hover:bg-primary group-hover:text-primary-foreground">
          Choisir les options
        </button>
      </div>
    </Link>
  );
}
