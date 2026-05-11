import { Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import type { Cake } from "@/data/mock";
import { getBakery } from "@/data/mock";

export function CakeCard({ cake }: { cake: Cake }) {
  const bakery = getBakery(cake.bakerySlug);
  return (
    <Link
      to="/cakes/$slug"
      params={{ slug: cake.slug }}
      className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-card transition hover:-translate-y-0.5 hover:shadow-soft"
    >
      <div className="aspect-[5/4] overflow-hidden bg-muted">
        <img
          src={cake.image}
          alt={cake.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-lg leading-tight">{cake.name}</h3>
            {bakery && <p className="mt-0.5 text-xs text-muted-foreground">{bakery.name} · {bakery.area}</p>}
          </div>
          <p className="whitespace-nowrap text-sm font-semibold">from ${cake.priceFrom}</p>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs">
          {cake.sameDay && (
            <span className="rounded-full bg-accent px-2 py-0.5 font-medium text-accent-foreground">Same-day</span>
          )}
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3 w-3" /> {cake.prepMins < 60 ? `${cake.prepMins}m prep` : `${Math.round(cake.prepMins / 60)}h prep`}
          </span>
        </div>
      </div>
    </Link>
  );
}
